"""Compatibility and regression tests for NeonPlan 3D 4.0.3 release."""

from __future__ import annotations

import base64
import copy
import json
from pathlib import Path

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.neonplan3d import packs, schema
from custom_components.neonplan3d.const import DOMAIN

ROOT = Path(__file__).resolve().parent.parent
PHASE_2_4_PACK = ROOT / "domolux" / "dist" / "domolux_signature_assets_phase_2_4.fp3dpack"
HQ_BUILDING = ROOT / "artifacts" / "domolux_headquarters" / "domolux_hq_master_building.json"


def _key() -> tuple[Ed25519PrivateKey, dict[str, str]]:
    private = Ed25519PrivateKey.generate()
    raw = private.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    return private, {packs.key_id(raw): base64.b64encode(raw).decode()}


def _sign(private: Ed25519PrivateKey, keys: dict[str, str], payload: dict) -> str:
    sig = base64.b64encode(private.sign(packs.canonical(payload))).decode()
    return json.dumps({"payload": payload, "signature": {"key": next(iter(keys)), "sig": sig}})


def test_phase_2_4_pack_payload_validates_while_unsigned_pack_still_rejected() -> None:
    """Phase 2.4 items carry `category` and parts carry `material`; validate_payload must accept them
    while verify_pack strictly rejects the unsigned package with bad_signature."""
    raw_text = PHASE_2_4_PACK.read_text(encoding="utf-8")
    raw_json = json.loads(raw_text)

    clean = packs.validate_payload(raw_json["payload"])
    assert len(clean["items"]) == 20
    assert clean["items"][0]["category"] == "Architectural Systems"
    assert any(p.get("material") == "oak_smoked" for p in clean["items"][0]["parts"])

    with pytest.raises(packs.PackError) as err:
        packs.verify_pack(raw_text)
    assert err.value.code == "bad_signature"


def test_phase_2_4_signed_round_trip_and_unknown_field_rejection() -> None:
    """Signing the exact Phase 2.4 payload passes verify_pack; unknown part fields still ask for update."""
    raw_json = json.loads(PHASE_2_4_PACK.read_text(encoding="utf-8"))
    private, keys = _key()
    signed_text = _sign(private, keys, raw_json["payload"])
    verified = packs.verify_pack(signed_text, keys=keys)
    assert verified["id"] == "domolux.signature_assets_phase_2_4"
    assert len(verified["items"]) == 20

    tampered = copy.deepcopy(raw_json["payload"])
    tampered["items"][0]["parts"][0]["future_unknown_prop"] = True
    with pytest.raises(packs.PackError) as err:
        packs.validate_payload(tampered)
    assert err.value.code == "needs_update"


def test_building_schema_supports_presentation_tier_openings_and_hq_export() -> None:
    """BUILDING_SCHEMA validates the full 5-level HQ export as well as pack-aware openings."""
    hq = json.loads(HQ_BUILDING.read_text(encoding="utf-8"))
    clean = schema.BUILDING_SCHEMA(hq)
    assert clean["settings"]["presentation_tier"] is True
    assert len(clean["floors"]) == 5

    # Opening schema supports pack and pack_asset fields without breaking legacy openings
    sample_room = clean["floors"][0]["rooms"][0]["id"]
    clean_opening = schema.OPENING_SCHEMA(
        {
            "id": "open_pack_test",
            "room_id": sample_room,
            "edge": 0,
            "offset": 1.0,
            "width": 0.9,
            "type": "door",
            "sill": 0.0,
            "height": 2.1,
            "pack": "domolux.architectural_doors_2_2",
            "pack_asset": "concealed_flush_door",
        }
    )
    assert clean_opening["pack"] == "domolux.architectural_doors_2_2"
    assert clean_opening["pack_asset"] == "concealed_flush_door"


async def test_packs_subscribe_emits_updates_on_import_and_remove(
    hass: HomeAssistant, hass_ws_client, monkeypatch: pytest.MonkeyPatch
) -> None:
    """neonplan3d/packs/subscribe pushes updated pack lists on import and removal."""
    raw_json = json.loads(PHASE_2_4_PACK.read_text(encoding="utf-8"))
    private, keys = _key()
    monkeypatch.setattr(packs, "PACK_PUBLIC_KEYS", keys)

    await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({"type": "neonplan3d/packs/subscribe"})
    sub_res = await client.receive_json()
    assert sub_res["success"]
    sub_id = sub_res["id"]

    await client.send_json_auto_id(
        {"type": "neonplan3d/packs/import", "pack": _sign(private, keys, raw_json["payload"])}
    )
    imp_res = await client.receive_json()
    ev1 = await client.receive_json()
    if imp_res["type"] == "event":
        ev1, imp_res = imp_res, ev1
    assert imp_res["success"] and imp_res["result"]["items"] == 20
    assert ev1["id"] == sub_id and [p["id"] for p in ev1["event"]["packs"]] == ["domolux.signature_assets_phase_2_4"]

    await client.send_json_auto_id({"type": "neonplan3d/packs/remove", "pack_id": "domolux.signature_assets_phase_2_4"})
    rem_res = await client.receive_json()
    ev2 = await client.receive_json()
    if rem_res["type"] == "event":
        ev2, rem_res = rem_res, ev2
    assert rem_res["success"]
    assert ev2["id"] == sub_id and ev2["event"]["packs"] == []


def test_phase_6_landmark_schema_fields() -> None:
    """Phase 6 landmark_site and per-floor architectural archetype fields validate cleanly."""
    from custom_components.neonplan3d.schema import BUILDING_SCHEMA, empty_building

    b = empty_building()
    b["settings"]["landmark_site"] = True
    b["floors"] = [
        {
            "id": "floor_level_03_domolux",
            "name": "DOMOLUX",
            "elevation": 7.6,
            "height": 3.4,
            "cut_height": 1.2,
            "rooms": [],
            "openings": [],
            "furniture": [],
            "placements": [],
            "background": None,
            "archetype": "domolux_monolith",
        }
    ]
    validated = BUILDING_SCHEMA(b)
    assert validated["settings"]["landmark_site"] is True
    assert validated["floors"][0]["archetype"] == "domolux_monolith"

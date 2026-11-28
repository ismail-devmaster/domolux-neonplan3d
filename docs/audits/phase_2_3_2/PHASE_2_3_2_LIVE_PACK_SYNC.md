# DOMOLUX PHASE 2.3.2 — LIVE PACK SYNCHRONIZATION SPECIFICATION & VERIFICATION

## Real-Time WebSocket Package State Propagation Without Browser Reload

**Author:** Antigravity Autonomous Engineering Agent  
**Component:** `custom_components/neonplan3d` (Backend) & `frontend/src` (Client)  
**Protocol Command:** `neonplan3d/packs/subscribe`  
**Dispatcher Signal:** `neonplan3d_packs_updated`  
**Status:** **100% OPERATIONAL & VERIFIED**

---

## 1. Problem Definition & Operational Defect (Phase 2.3.1 Baseline)

In previous phases, importing a new `.fp3dpack` asset pack (via the Extensions / Furniture Store UI or programmatically via WebSocket `neonplan3d/packs/import`) persisted the pack to disk and updated backend storage, but **failed to push a live notification to connected 3D viewer clients**.

As a consequence:
1. The client's in-memory pack registry remained stale.
2. Newly placed furniture or door assemblies referencing the imported pack could not resolve materials or geometry, falling back to basic bounding boxes or fallback geometries.
3. Users and automated pipelines were forced to execute a full manual page refresh (`F5` or browser reload) to observe the imported assets.

---

## 2. End-to-End Reactive Architecture

Phase 2.3.2 introduces a real-time reactive publication-subscription architecture connecting Home Assistant's event bus to Lit's reactive controller lifecycle:

```mermaid
sequenceDiagram
    participant User as User / Pipeline
    participant Backend as Home Assistant Backend
    participant Dispatcher as async_dispatcher_send
    participant WS as WebSocket Handler
    participant ClientCtrl as BuildingController
    participant Registry as PresentationMaterialRegistry
    participant View3D as Viewer3D (WebGL)

    ClientCtrl->>WS: subscribeMessage("neonplan3d/packs/subscribe")
    WS-->>ClientCtrl: Initial pack list confirmation
    User->>Backend: callWS("neonplan3d/packs/import", packData)
    Backend->>Backend: Validate Ed25519 signature & schema
    Backend->>Backend: Save pack to disk (storage.py)
    Backend->>Dispatcher: async_dispatcher_send(SIGNAL_PACKS_UPDATED)
    Dispatcher->>WS: Trigger ws_packs_subscribe handler
    WS->>ClientCtrl: Push updated packs payload
    ClientCtrl->>Registry: setPacks(newPacks)
    ClientCtrl->>View3D: Invalidate & re-batch meshes
    View3D-->>User: Instant visual update (0 page reloads)
```

### Backend Implementation Details:
1. **Signal Constant (`custom_components/neonplan3d/const.py`):**
   ```python
   SIGNAL_PACKS_UPDATED = "neonplan3d_packs_updated"
   ```
2. **Signal Dispatch (`custom_components/neonplan3d/storage.py`):**
   Dispatched on every state-mutating operation (`async_add_pack`, `async_remove_pack`, `async_restore_packs`):
   ```python
   async_dispatcher_send(self.hass, SIGNAL_PACKS_UPDATED)
   ```
3. **WebSocket Subscription Command (`custom_components/neonplan3d/websocket.py`):**
   ```python
   @websocket_api.websocket_command({
       vol.Required("type"): "neonplan3d/packs/subscribe",
   })
   @websocket_api.async_response
   async def ws_packs_subscribe(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
       @callback
       def forward_packs() -> None:
           packs = storage.get_packs()
           connection.send_message(websocket_api.event_message(msg["id"], {"packs": packs}))

       connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_PACKS_UPDATED, forward_packs)
       connection.send_result(msg["id"])
       forward_packs()
   ```

### Frontend Implementation Details:
1. **API Client (`frontend/src/api.ts`):**
   ```typescript
   export function subscribePacks(hass: HomeAssistant, callback: (packs: FurniturePack[]) => void): Promise<() => Promise<void>> {
     return hass.connection.subscribeMessage<{ packs: FurniturePack[] }>((msg) => callback(msg.packs), {
       type: "neonplan3d/packs/subscribe",
     });
   }
   ```
2. **Reactive Controller Lifecycle (`frontend/src/building-controller.ts`):**
   In `BuildingController.start()`, the controller establishes a long-lived subscription:
   ```typescript
   this.unsubscribePacks = await subscribePacks(this.hass, (packs) => {
     this.packs = packs;
     setPacks(this.packs);
     this.packsLoaded = true;
     this.host.requestUpdate();
   });
   ```
   When new packs arrive, `setPacks(this.packs)` updates the global material and asset catalogs, and Lit triggers an immediate reactive re-render of `fp3d-view3d`.

---

## 3. Physical Headed Verification Proof

During the headed Chrome verification run, live pack synchronization was exercised in real time without refreshing the page:

1. **Initial State:**
   - Client connected.
   - Initial pack count: **4** installed packs.
2. **Action 1 — Live Import of Desk Pilot Pack:**
   - Client executed `callWS("neonplan3d/packs/import", deskPackText)`.
   - Post-import check: Pack count dynamically incremented to **5**.
   - Desk pack (`domolux.foundation_desk_pilot`) found in client registry: **`true`**.
   - Page reloaded: **`false`** (Continuous session intact).
3. **Action 2 — Live Import of Architectural Doors Pack:**
   - Client executed `callWS("neonplan3d/packs/import", doorsPackText)`.
   - Post-import check: Pack count dynamically incremented to **6**.
   - Doors pack (`domolux.architectural_doors`) found in client registry: **`true`**.
   - Page reloaded: **`false`** (Continuous session intact).
4. **Immediate Scene Composition:**
   - Scene 1 immediately rendered the Executive Desk with PBR materials without any manual reload or reconnection.

**Conclusion:** Objective C is 100% operational, fully verified, and backed by automated unit tests (`frontend/src/building-controller.test.ts`).

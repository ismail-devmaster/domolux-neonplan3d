// Walk through the house at eye height: loaded on demand when walk mode or pets starts.

import type * as WalkBundle from "./viewer/walk.ts";

/** Content hash of the walk bundle, set by the build (see build.mjs). */
declare const __FP3D_WALK_HASH__: string;

let loading: Promise<typeof WalkBundle> | undefined;

export function loadWalk(): Promise<typeof WalkBundle> {
  if (typeof process !== "undefined" && process.versions?.node) {
    const target = "./viewer/walk.ts";
    loading ??= import(target) as Promise<typeof WalkBundle>;
  } else if (typeof window !== "undefined" && typeof import.meta.url === "string") {
    const hash = typeof __FP3D_WALK_HASH__ !== "undefined" ? __FP3D_WALK_HASH__ : "";
    const url = new URL(`./neonplan3d-walk.js?v=${hash}`, new URL(import.meta.url)).href;
    loading ??= (import(/* @vite-ignore */ url) as Promise<typeof WalkBundle>).catch((err) => {
      loading = undefined;
      throw err;
    });
  } else {
    const target = "./viewer/walk.ts";
    loading ??= import(target) as Promise<typeof WalkBundle>;
  }
  return loading;
}

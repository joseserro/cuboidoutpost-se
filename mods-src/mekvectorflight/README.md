# Mekanism Vector Flight

A small Forge 1.20.1 mod for Cuboid Outpost: Splendor Edition. It adds the **Vector** jetpack mode from newer Mekanism versions (10.5+, which only exist for Minecraft 1.20.4+ on NeoForge) to Mekanism 10.4.16. It's built by `npm run build` (see `tools/lib/local-mods.mjs`) into `overrides/mods/mekvectorflight-1.20.1-1.0.0.jar`, and runs on both client and server.

## How it plays

The Jetpack, Armored Jetpack and MekaSuit Jetpack Unit get a fourth mode. The mode key cycles **Regular → Hover → Vector → Disabled**, as in newer Mekanism.

In Vector mode, holding jump thrusts along your "up" direction, which tilts with your head:

| Looking | Thrust |
|---|---|
| Straight ahead | Straight up, like Regular |
| 45° down | Half up, half forward |
| Straight down | All forward (you lose height) |

Hold **sneak** to thrust straight up, like Regular mode. While flying with an elytra it boosts like Regular mode. Thrust is the jetpack's usual 0.15 per tick, and it uses hydrogen the same way. As upstream does, upward thrust fades as you speed up vertically instead of hitting a hard cap.

## How it works

All changes are mixins into Mekanism (`remap = false`). Minecraft members are called by their SRG names (looked up with `tools/srg-names.mjs`), because the mod is compiled with plain `javac` against the SRG-named Minecraft jar.

| Mixin | Target | What it does |
|---|---|---|
| `JetpackModeMixin`, `JetpackModeInvoker` | `IJetpackItem$JetpackMode` | Appends a `VECTOR` constant (ordinal 3, so saved modes don't shift) to `$VALUES` and `MODES`, and overrides `adjust` for the upstream cycling order. |
| `CommonPlayerTickHandlerMixin` | `CommonPlayerTickHandler.tickEnd` | Redirects `getPlayerJetpackMode` and `handleJetpackMotion` to `VectorFlight`, so Vector mode thrusts, burns hydrogen and prevents fall damage. |
| `ClientTickHandlerMixin` (client) | `ClientTickHandler.isJetpackInUse`, `tickStart` | Treats Vector like Regular for "jetpack in use" (motion, sound, flame particles, the state sent to the server), and redirects the local player's motion the same way. |

`VectorFlight.handleJetpackMotion` is upstream's code from Mekanism 10.7 (`IJetpackItem.handleJetpackMotion`, MIT), with the thrust fixed at 0.15. The HUD icon is upstream's `jetpack_vector.png`. See `LICENSE`.

The mod requires Mekanism `[10.4.16,10.5)`. Its injectors are required (`defaultRequire: 1`), so if a Mekanism update moves these methods, the game fails at startup with a clear mixin error instead of the mode silently not working.

## Tested

On the pack's test server, a KubeJS probe (`tools/test-scripts/server_scripts/zz_test_vector_probe.js`) checked that:
- the enum has `VECTOR` at ordinal 3 and `byIndexStatic(3)` returns it;
- the mode cycles in the order above;
- on a fake player, thrust follows the pitch (0°: up 0.15; 45°: 0.106 up, 0.106 forward; 90°: 0.149 forward) and sneaking gives straight-up thrust.

The client mixin's three target calls were checked against Mekanism 10.4.16's bytecode. Still to check in-game: the feel of flying, the HUD icon and mode name, the MekaSuit module setting, and the jetpack sound and particles in Vector mode.

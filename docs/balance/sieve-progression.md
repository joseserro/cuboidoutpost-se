# Sieve progression rebalance (1.20.1)

Players reported that sieving was too strong and let them skip quest branches. The clearest case was getting osmium far too early. This document covers the 1.20.1 pack (Splendor Edition 3.x). It maps where the quests mean you to get each sieve resource, lists the shortcuts sieving opened, and describes what was changed and what still needs testing in-game.

The 1.16.5 pack had the same problem and got a similar fix (see `docs/balance/sieve-progression.md` on `main`). The 1.20.1 pack is built differently, so the numbers here were worked out again from this pack's own scripts and quests.

## How sieving works in this pack

There are two sieve systems, and both have to be fixed together.

- **Ex Nihilo: Sequentia sieves** (`recipes/sieve/*.js`). The pack removes every mod default (`remove_default_drops.js`) and defines all drops itself. `flattenSieveRecipes = true` (`config/exnihilosequentia-common.toml`), so a mesh rolls its own entries **and every lower tier's entries**. Ex Nihilo meshes also take Fortune enchantments.
- **Create Sifting** (`recipes/sieve/create_sifer_drops/*.js`). The Create Sifter is unlocked very early ("A little helper", Getting Going). Each mesh has its own complete drop list (no flattening). Mod defaults for sand, red sand, dirt, gravel and soul sand are removed by id (`remove_default_create_drops.js`).
- **The meshes are interchangeable.** `recipes.js` (lines 402-442) has 1:1 shapeless conversions: String = String Mesh, Flint = Andesite Mesh, Iron = Zinc Mesh, Diamond = Brass Mesh, Emerald = Custom Mesh, Netherite = Advanced Brass Mesh. Any mesh you can make in one system, you have in both. A gate on one mesh recipe only works if the matching recipe in the other system has the same gate.

All rates below are **expected drops per sieved block**. For Ex Nihilo they are the flattened totals, which is what the player actually gets. Mesh tiers are written S/F/I/D/E/N (String, Flint, Iron, Diamond, Emerald, Netherite). Four ore pieces craft into one raw ore, and raw ores can be doubled or better once ore processing is available.

Live recipes were confirmed on the test server with the recipe probe (`tools/test-scripts/server_scripts/zz_test_recipe_probe.js`). It now prints every sieve recipe's drop and per-mesh chances. Before the change the server had 122 Ex Nihilo and 131 Create Sifting recipes, and no mod default sieve recipe survived.

## 1. Intended progression (from the quests)

| tier | chapter / quest | what you get | gate |
|---|---|---|---|
| T0 | Getting Started | cuboid metals, Molecular Recycler, QTC, Carbon Nanotubes | - |
| T1 | Getting Going: "Meshed Together", "Flinty Meshy Upgrade", "Zinc and Tin", "Copper and Nickel", "Silver and Aluminium", "Close the coal mines", "Lovely Lapis Lazuli", "A little helper" (Create Sifter) | String Mesh (dirt, dust, sand, silica, cellulose), Flint Mesh (the six base metals from crushed andesite/diorite/granite, coal, lapis, Thermal gems, sky dust) | string, flint |
| T2 | Getting Creative: "Don't be anemic", "Irn Bru" | iron (Create washing for nuggets, then QTC with Wikidium). Iron is gated: vanilla nugget smelting is removed (`gating.js`), the recycler blacklists iron, zombies drop none. Iron makes the **Iron Mesh** possible | Andesite Alloy |
| T3 | Getting No Tinks Done: "Crushed Netherrack", "Gold! (Gold)", "Beware of the oysters", "More like St John's Wort", "Powdered Blaze", "It's a scrap from the Nether, right?", "Netherite!", "Olde Fungus" | Iron Mesh: gold, netherite scrap, ender pearls, nether wart, blaze powder, quartz, diamonds ("Diamonds can be obtained by sieving Gravel or Crushed Diorite with an Iron Mesh"). **Diamond Mesh**: ancient spores, emeralds, ghast tears | copper (chapter), iron (mesh) |
| T4 | Getting Immersed, ending in **"Osmium Osmosis"** | coke oven, creosote, treated wood, alloy kiln, invar, Induction Smelter. **Osmium** = 2 Thatldu + 2 Carbon Nanotubes + 2 iron → 4 osmium (`thermal.js:199`). This unlocks Getting Mekanised and Allo? Allo? Alloy! | aluminium + iron |
| T5 | Getting Mekanised, Allo? Allo? Alloy!, Ther-malcontents, Getting Digital | steel, ore multiplication, AE2 (needs the recycler and certus/fluix from Iron/Diamond Mesh) | osmium |
| later | Baste the Rainbow (diamond/emerald furnaces), Up up and away, All Powah-ful! (uraninite reactors, Appendix D), Quantum Singularities (Appendix D), What's left in the End (dimensional shards, Netherite Mesh) | completionist / late | - |

The main line never asks for the **Emerald Mesh**. Its drops (osmium, uranium, Powah raw uraninite, fluix crystals from sky stone, beetroot seeds) all belong after osmium. Lead is only available from sieving (Iron Mesh gravel); its first uses are IE and Thermal parts in T4/T5. Uranium has no quest use before Mekanism, but Powah's Energizing Orb (Powah to the Person!, unlocked by "Irn Bru") turns uranium ingots into uraninite (`powah:energizing/uranium_to_uraninite`). Platinum is only used for its singularity.

### Mesh costs (before this change)

| mesh (Ex Nihilo / Create) | recipe | earliest realistic point |
|---|---|---|
| String / String Mesh | 9 string (Ex Nihilo) or 8 sticks + 1 string (Create) | Getting Going |
| Flint / Andesite Mesh | 6 flint + String Mesh | Getting Going |
| Iron / Zinc Mesh | 6 iron + Flint Mesh | end of Getting Creative ("Irn Bru") |
| Diamond / Brass Mesh | 6 diamonds + Iron Mesh | soon after: about 80 crushed diorite at 7.5% |
| Emerald / Custom Mesh | 6 emeralds + Diamond Mesh (`exnihilosequentia:ens_emerald_mesh`, `create_sifter_meshes.js:50-61`) | soon after: about 80 crushed granite at 7.5% |
| Netherite / Advanced Brass Mesh | smithing: Emerald Mesh + Thatldu template + netherite ingot (`create_sifter_meshes.js`) | Getting No Tinks Done ("Netherite!") |

## 2. Bypasses found

1. **Osmium from the Emerald Mesh, about two chapters early (the reported problem).** With 6 iron from "Irn Bru", a player can go Iron Mesh, then diamonds (about 80 crushed diorite), then Diamond Mesh, then emeralds (about 80 crushed granite), then Emerald Mesh. Every step is sieving. The Emerald / Custom Mesh then gave 0.1 osmium pieces per gravel (`sieve/gravel_drops.js:27`, `create_gravel_drops.js:70,90`). Gravel is cheap and the Create Sifter automates it. That skips all of Getting Immersed (coke oven, creosote, treated wood, alloy kiln, invar, Induction Smelter) and goes straight to Getting Mekanised. Both systems were open: the Create Custom Mesh had the same cheap recipe (`create_sifter_meshes.js:50-61`), and the meshes convert into each other (`recipes.js:430-435`).
2. **Uranium at the Iron Mesh.** 0.125 uranium pieces per gravel, from the Iron / Zinc Mesh up (`sieve/gravel_drops.js:17`, `create_gravel_drops.js:30,46,64,84`). Together with Powah's uranium-to-uraninite energizing recipe, this gave Powah reactor fuel at T2/T3. That bypasses the intended Emerald-Mesh raw uraninite (and with it the osmium gate). It also gave uranium blocks, a heat-15 crucible source (`heat_sources.js`), long before Mekanism.
3. **Early osmium from the Molecular Recycler.** The starting outpost has Advanced Solar Generators (whose Solar Generators contain 2 osmium each), Wind Generators (3 osmium) and Advanced Energy Cubes (2 osmium). The quests tell you to recycle them. `config/cuboidmod/recycler/result_item_tag_blacklist.json` blocks iron and the cuboid metals from recycler output, but **not osmium**. A handful of osmium could therefore come back in Getting Started. That would also be enough for a gate that costs a few osmium ingots.
4. **Upper meshes stacking too much (Ex Nihilo only).** Flattening added every tier's bonus on top of the lower ones:
   - Each base metal reached 0.65 pieces per block at the Diamond Mesh (2.6 times the Flint rate).
   - Gold from crushed netherrack reached 1.05.
   - Diamonds from crushed diorite reached 0.45.
   - Emeralds from crushed granite reached 0.35.
   - Lead reached 0.40.

   The Create meshes for the same items were much lower (for example gold 0.45 and diamonds 0.15 at the top tier). On crushed andesite and granite, the Create Zinc and Brass meshes even gave *fewer* metals than the Andesite Mesh (0.175/0.225 against 0.25). So the two systems disagreed, and the Ex Nihilo top tiers were the generous outliers.

Other routes checked, no early leak found:
- **Ore pieces.** 4 pieces craft into 1 raw ore (`ens_raw_*`, `exnihilomekanism:ens_osmium_pieces`). This only multiplies what the sieve gives.
- **Ex Nihilo hammer, crucible and barrel recipes.** None outputs ores.
- **Create crushing wheels, millstone and washing.** Washing gravel gives iron nuggets, which is the intended iron route. Every osmium, uranium and platinum crushing or washing recipe needs raw ore or ore blocks first.
- **Thermal pulverizer.** The stone-to-ore recipes are already removed in `gating.js`.
- **Mob drops.** cuboidmod has only block loot tables. InControl's `loot.json` only removes drops.
- **Quest rewards and reward tables.** None gives meshes, osmium, uranium or platinum. The All Powah-ful! uraninite reward comes after already having uraninite.
- **Industrial Foregoing laser drill.** Its ore laser base needs an advanced machine frame (Appendix D).
- **Singularity Resource Generators.** These need a full singularity of the metal.
- **Cuboid Overworld ores.** Group 5.

## 3. Changes

### Emerald-tier mesh gate (`recipes/create_sifter_meshes.js`)

Both emerald-tier recipes now need osmium:

```
E O E      E = emerald (6)
E M E      O = #forge:ingots/osmium (2)
E O E      M = Diamond Mesh (Ex Nihilo) / Brass Mesh (Create)
```

- `exnihilosequentia:ens_emerald_mesh` is removed by id and replaced with the recipe above.
- The `createsifter:custom_mesh` recipe gets the same two osmium ingots.

The 1:1 conversions in `recipes.js` are unchanged and now stay behind the same gate. The Netherite and Advanced Brass meshes are smithed from the emerald tier, so they are gated too. Nothing needed for "Osmium Osmosis" comes from emerald-tier drops, so there is no circular dependency. The Iron and Diamond meshes are unchanged, so diamonds, emeralds, gold, netherite scrap and certus arrive exactly where the quests say.

### Recycler (`config/cuboidmod/recycler/result_item_tag_blacklist.json`)

The tags `forge:ingots/osmium`, `forge:storage_blocks/osmium`, `forge:dusts/osmium`, `forge:nuggets/osmium` and `forge:ores/osmium` are added. This uses the same mechanism and entries the pack already uses to keep iron behind Getting Creative. Recycling the roof generators still returns their other parts (alloys, energy tablets, redstone and so on).

### Drop tables

Ex Nihilo values are the flattened totals. Create values are per mesh, and after the change they are the same as Ex Nihilo for every row. S/F/I/D/E/N:

| input → drop | before (Ex Nihilo) | before (Create) | after (both) | why |
|---|---|---|---|---|
| crushed andesite → tin, zinc; crushed granite → copper, nickel | -/.25/.425/.65/.65/.65 | -/.25/.175/.225/.225/.225 | -/.25/.32/.40/.40/.40 | Flint rate (early game) unchanged. Each upgrade is a modest gain, not ×2.6. Create no longer gets worse when you upgrade the mesh |
| crushed diorite → silver, aluminium | -/.25/.425/.65/.65/.65 | same as Ex Nihilo | -/.25/.32/.40/.40/.40 | same |
| gravel → lead | -/-/.175/.40/.40/.40 | -/-/.175/.225/.225/.225 | -/-/.175/.25/.25/.25 | stays at the Iron Mesh (its only source). Diamond-tier stacking trimmed |
| gravel → **uranium** | -/-/.125/.125/.125/.125 | same | -/-/-/-/**.08/.12** | moved behind the osmium gate (bypass 2) |
| gravel → **osmium** | -/-/-/-/.10/.10 | same | -/-/-/-/**.05/.08** | the mesh now costs osmium, and the rate is halved so the Induction Smelter stays the main early source |
| crushed netherrack → gold | -/-/.25/.60/1.05/1.05 | -/-/.25/.35/.45/.45 | -/-/.25/.35/.45/.45 | Iron Mesh rate (the quests' gold source) unchanged. Ex Nihilo brought down to the Create values |
| crushed diorite → diamond | -/-/.075/.175/.30/.45 | -/-/.075/.10/.125/.15 | -/-/.075/.10/.125/.15 | Iron Mesh rate unchanged (still about 80 blocks for a Diamond Mesh) |
| crushed granite → emerald | -/-/-/.075/.20/.35 | -/-/-/.075/.125/.15 | -/-/-/.075/.125/.15 | Diamond Mesh rate unchanged (still about 80 blocks for 6 emeralds) |

Files:
- Ex Nihilo: `sieve/gravel_drops.js`, `crushed_andesite_drops.js`, `crushed_diorite_drops.js`, `crushed_granite_drops.js`, `crushed_netherrack_drops.js`
- Create: `create_sifer_drops/create_gravel_drops.js`, `create_crushed_andesite_drops.js`, `create_crushed_diorite_drops.js`, `create_crushed_granite_drops.js` (the Create netherrack, diamond and emerald rows already had the new values)

Not changed:
- String- and Flint-mesh drops of every input, so the skyblock start feels the same
- gravel diamonds (Iron Mesh 0.025), emeralds (Diamond Mesh 0.05) and iron pieces (Diamond Mesh 0.25)
- Powah raw uraninite (Emerald Mesh 0.025), gravel gold and platinum (Netherite 0.15)
- netherite scrap, quartz, nether wart, ghast tears, ender pearls, dimensional shards
- all dust, sand, dirt, leaf, cellulose, silica and sky stone drops

### Quests

- **This is Meshed Up** (`getting_meshed_up.snbt`): the uranium pieces node `6737BDC6700D2137` moved from "Iron Mesh + Gravel" (`62714B005AA7C33E`) to "Emerald Mesh + Gravel" (`0B70DF277F4F1902`). Its position moved from (15.5, 4) to (1, 30.5), next to raw uraninite.
- **Osmium Osmosis** (`getting_immersed.snbt`, `556EC4397E364D31`): one new paragraph says that the Emerald / Custom Mesh needs 2 osmium ingots and is where osmium and uranium pieces start. No ids, tasks or dependencies changed. The quest text is inline in the SNBT (the `cuboidquests` lang file is a 1.16.5 leftover that the 1.20.1 chapters don't reference).

## 4. Not verified / needs an in-game check

1. **Recycler blacklist.** It has not been exercised in-game. Recycle a roof Wind or Advanced Solar Generator in a new world and check that no osmium comes back and that the other parts still do. Also confirm that nothing early depended on recycled osmium. The quests only ask for redstone and alloy/energy-tablet parts from those generators.
2. **JEI.** Check that the Emerald Mesh and the Custom Mesh each show only the osmium recipe (plus the conversion), and that the Ex Nihilo and Create sieve pages show the new rates.
3. **Fortune on Ex Nihilo meshes.** This still raises every drop. It is not adjustable from recipe scripts, and Create Sifting has no equivalent. The rates assume some players use it.
4. **Grind feel.** These were not playtested:
   - The early game should be unchanged.
   - Reaching the Diamond Mesh and 6 emeralds should take the same number of blocks as before.
   - Mid-game base-metal sieving at the Diamond Mesh gives about 40% fewer pieces than the old Ex Nihilo rate. It is about the same as or better than the old Create rate. Ore doubling (Smoosher, crushing, Mekanism) is meant to make up the rest.
5. **Players with existing worlds** keep any Emerald, Custom, Netherite or Advanced Brass meshes they already made.
6. **Optional follow-up.** The "Emerald Mesh + Gravel" appendix node has no osmium pieces child (it never had one). Adding one would complete the reference, but it needs a new quest id.
7. **Not sieve-related, left alone.** The IE Excavator's mineral veins (for example uraninite) were not checked. The Excavator needs IE steel and a large multiblock, so it comes after osmium anyway.

## 5. Validation

- `node tools/build.mjs --check`: passes.
- `node tools/test-server.mjs`: the server boots. The KubeJS log shows the same 32 warning lines before and after the change (all pre-existing: outer_end vertical slabs, pamhc2foodcore, chipped_express, the smoosher lapis plate). The startup log has the same 1 line. There were no script errors.
- Live probe after the change:
  - `exnihilosequentia:ens_emerald_mesh` is gone.
  - The new Emerald Mesh and Custom Mesh recipes both list `mekanism:ingot_osmium` twice next to 6 emeralds and the Diamond or Brass Mesh.
  - The Ex Nihilo gravel rolls are osmium `emerald=0.05 netherite=0.03`, uranium `emerald=0.08 netherite=0.04` and lead `iron=0.175 diamond=0.075`.
  - The Create Zinc and Brass gravel lists no longer contain uranium.
  - Every other changed row matches the table above.
  - The recipe counts are unchanged (122 Ex Nihilo, 131 Create Sifting).

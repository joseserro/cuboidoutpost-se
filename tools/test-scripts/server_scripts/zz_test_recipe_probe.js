// priority: -100
// Test-server only (copied in by tools/test-server.mjs, never shipped).
// After the server has fully loaded, list live recipes whose id, output or inputs match the probe
// pattern. This sees the final recipe manager, including recipes mods add outside the KubeJS event
// and the effect of KubeJS removals. Output goes to logs/kubejs/server.log as "[probe] ..." lines.
// Sieve recipes (Ex Nihilo and Create Sifting) are printed with their drops and per-mesh chances.
// KubeJS 6 (Minecraft 1.20.1): Rhino maps Minecraft's names, so Mojang method names work here.
// Rhino note: declare variables with let at the top of a function; const/let inside nested blocks
// of a repeatedly-called callback can fail with "redeclaration of var".
const PROBE_PATTERN = /singularity|_qs$|_mesh\b|osmium|uranium|uraninite|platinum|lead_pieces|iron_pieces|gold_pieces|minecraft:diamond\b|minecraft:emerald\b|fluix_crystal|netherite_scrap|dimensionalshard/

function probeStack(s) {
  try { return (s.getCount() > 1 ? s.getCount() + 'x ' : '') + String(s.id) } catch (e) { return String(s) }
}

function probeIngredient(ing) {
  // KubeJS 6 ingredient helper (the raw Mojang getItems() is not reachable from Rhino here)
  let ids = []
  ing.getItemIds().forEach(i => ids.push(String(i)))
  return ids.length ? ids[0] + (ids.length > 1 ? '+' + (ids.length - 1) : '') : '-'
}

function probeRecipe(r, access) {
  let id = String(r.getId())
  let type = String(r.getType())
  let out = ''
  let ings = []
  let parts = []
  // modded recipe types may not print their id, so recognise sieve recipes by their methods
  if (r.getRolls !== undefined && r.getDrop !== undefined) type = 'exnihilosequentia:sifting'
  else if (id.indexOf('createsifter:') == 0 && r.getRollableResults !== undefined) type = 'createsifter:sifting'
  try {
    if (type == 'exnihilosequentia:sifting') {
      // input, drop, and the per-mesh chances (before flattening)
      ings.push(probeIngredient(r.getInput()))
      r.getRolls().forEach(m => parts.push(String(m.getMesh()).toLowerCase() + '=' + m.getChance()))
      out = probeStack(r.getDrop()) + ' [' + parts.join(' ') + ']' + (r.isWaterlogged() ? ' wet' : '')
    } else if (type == 'createsifter:sifting') {
      r.getIngredients().forEach(ing => ings.push(probeIngredient(ing)))
      r.getRollableResults().forEach(o => parts.push(probeStack(o.getStack()) + '@' + o.getChance()))
      out = parts.join(' ')
    } else {
      out = probeStack(r.getResultItem(access))
      r.getIngredients().forEach(ing => ings.push(probeIngredient(ing)))
    }
  } catch (e) { out = out + ' (probe failed: ' + String(e).replace(/Error/g, 'E') + ')' }
  return { id: id, type: type, out: out, ings: ings.join(',') }
}

ServerEvents.loaded(event => {
  let access = event.server.registryAccess()
  let n = 0
  let sieves = { 'exnihilosequentia:sifting': 0, 'createsifter:sifting': 0 }
  event.server.getRecipeManager().getRecipes().forEach(r => {
    let p = probeRecipe(r, access)
    if (sieves[p.type] !== undefined) sieves[p.type]++
    if (!PROBE_PATTERN.test(p.id) && !PROBE_PATTERN.test(p.out) && !PROBE_PATTERN.test(p.ings)) return
    n++
    console.info('[probe] ' + p.id + ' -> ' + p.out + ' :: ' + p.type + ' :: ' + p.ings)
  })
  console.info('[probe] live sieve recipes: ENS ' + sieves['exnihilosequentia:sifting'] + ', Create Sifting ' + sieves['createsifter:sifting'])
  console.info('[probe] total matching recipes: ' + n)
})

// priority: -100
// Test-server only (copied in by tools/test-server.mjs, never shipped).
// After the server has fully loaded, list live recipes whose id, output or inputs match the probe
// pattern. This sees the final recipe manager, including recipes mods add outside the KubeJS event
// and the effect of KubeJS removals. Output goes to logs/kubejs/server.log as "[probe] ..." lines.
// KubeJS 6 (Minecraft 1.20.1): Rhino maps Minecraft's names, so Mojang method names work here.
const PROBE_PATTERN = /singularity|_qs$|mesh_emerald|osmium/

ServerEvents.loaded(event => {
  const server = event.server
  const access = server.registryAccess()
  let n = 0
  server.getRecipeManager().getRecipes().forEach(r => {
    const id = String(r.getId())
    let out = ''
    try { out = String(r.getResultItem(access)) } catch (e) { out = '?' }
    let ings = []
    try {
      r.getIngredients().forEach(ing => {
        const stacks = ing.getItems()
        ings.push(stacks.length ? String(stacks[0]) + (stacks.length > 1 ? '+' + (stacks.length - 1) : '') : '-')
      })
    } catch (e) { ings = ['?'] }
    const type = String(r.getType())
    if (!PROBE_PATTERN.test(id) && !PROBE_PATTERN.test(out) && !PROBE_PATTERN.test(ings.join(','))) return
    n++
    console.info('[probe] ' + id + ' -> ' + out + ' :: ' + type + ' :: ' + ings.join(','))
  })
  console.info('[probe] total matching recipes: ' + n)
})

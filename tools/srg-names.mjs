// Look up the SRG (runtime) names of Minecraft fields and methods, for code in mods-src/.
//
//   node tools/srg-names.mjs <mojang class name> [member name]...
//   node tools/srg-names.mjs net.minecraft.world.phys.Vec3 scale add x
//
// On Forge 1.17+ Minecraft classes keep their Mojang names at runtime, but fields and methods
// use SRG names (f_12345_, m_12345_). mods-src/ is compiled with plain javac against the SRG
// server jar, so its sources call Minecraft members by SRG name (with the Mojang name in a comment).
//
// Reads the mappings the Forge installer downloaded into run/server-<mc>/libraries, so run
// `npm run test-server` once first. The Mojang mappings stay on your machine (their licence
// doesn't allow redistributing them).
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { RUN_DIR, loadManifest } from './lib/paths.mjs'

const [className, ...members] = process.argv.slice(2)
if (!className) {
  console.error('usage: node tools/srg-names.mjs <mojang class name> [member name]...')
  process.exit(2)
}

const mc = loadManifest().minecraft.version
const libs = path.join(RUN_DIR, `server-${mc}`, 'libraries')
const find = (dir, re) => {
  if (!fs.existsSync(dir)) return null
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) { const r = find(p, re); if (r) return r } else if (re.test(ent.name)) return p
  }
  return null
}
const mojFile = find(path.join(libs, 'net', 'minecraft', 'server'), /^server-.*-mappings\.txt$/)
const mcpZip = find(path.join(libs, 'de', 'oceanlabs', 'mcp', 'mcp_config'), /^mcp_config-[^-]+-[^-]+\.zip$/)
if (!mojFile || !mcpZip) {
  console.error(`Mappings not found under ${libs}. Run \`npm run test-server\` once to install the Forge server.`)
  process.exit(1)
}

// Mojang mappings (ProGuard format): named -> obfuscated.
const classes = new Map() // named class -> { obf, members: [{ kind, name, ret, args, obf }] }
let cur = null
for (const line of fs.readFileSync(mojFile, 'utf8').split('\n')) {
  if (!line || line.startsWith('#')) continue
  if (!line.startsWith(' ')) {
    const m = line.match(/^(\S+) -> (\S+):$/)
    cur = { obf: m[2], members: [] }
    classes.set(m[1], cur)
    continue
  }
  const m = line.trim().replace(/^\d+:\d+:/, '').match(/^(\S+) ([^\s(]+)(\(([^)]*)\))?(?::\d+:\d+)? -> (\S+)$/)
  if (m) cur.members.push({ kind: m[3] ? 'method' : 'field', ret: m[1], name: m[2], args: m[4] ? m[4].split(',').filter(Boolean) : [], obf: m[5] })
}
const obfOf = new Map([...classes].map(([n, c]) => [n, c.obf]))
const prim = { void: 'V', boolean: 'Z', byte: 'B', char: 'C', short: 'S', int: 'I', long: 'J', float: 'F', double: 'D' }
const desc = t => {
  let dims = ''
  while (t.endsWith('[]')) { dims += '['; t = t.slice(0, -2) }
  return dims + (prim[t] ?? `L${(obfOf.get(t) ?? t).replace(/\./g, '/')};`)
}

// MCP config (tsrg2): obfuscated -> SRG.
const tsrg = execFileSync('unzip', ['-p', mcpZip, 'config/joined.tsrg'], { encoding: 'utf8', maxBuffer: 1e8 })
const srg = new Map() // obf class -> Map(key -> srg) with key "name desc" for methods, "name" for fields
let block = null
for (const line of tsrg.split('\n')) {
  if (!line || line.startsWith('tsrg2') || line.startsWith('\t\t')) continue
  if (!line.startsWith('\t')) { block = new Map(); srg.set(line.split(' ')[0], block); continue }
  const p = line.trim().split(' ')
  if (p[1]?.startsWith('(')) block.set(`${p[0]} ${p[1]}`, p[2])
  else block.set(p[0], p[1])
}

const cls = classes.get(className)
if (!cls) {
  console.error(`Unknown class ${className}`)
  process.exit(1)
}
const table = srg.get(cls.obf) ?? new Map()
const wanted = members.length ? new Set(members) : null
for (const m of cls.members) {
  if (wanted && !wanted.has(m.name)) continue
  const key = m.kind === 'method' ? `${m.obf} (${m.args.map(desc).join('')})${desc(m.ret)}` : m.obf
  const name = table.get(key) ?? '(not renamed)'
  const sig = m.kind === 'method' ? `${m.ret} ${m.name}(${m.args.join(', ')})` : `${m.ret} ${m.name}`
  console.log(`${name.padEnd(14)} ${sig}`)
}

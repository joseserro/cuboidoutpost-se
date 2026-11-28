// A local Forge server install for the pack's Minecraft version, in run/server-<mc> (git-ignored).
// Used by the test server, and by local-mods.mjs for the SRG-named Minecraft jar that mods-src/
// code compiles against. The Java version Forge needs (8 for 1.16.5, 17 for 1.17-1.20.4, 21 after
// that) is downloaded to .cache/jre<version>.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { CACHE_DIR, RUN_DIR, loadManifest } from './paths.mjs'

const manifest = loadManifest()
export const mc = manifest.minecraft.version
const forgeVersion = manifest.minecraft.modLoaders.find(l => l.primary).id.replace(/^forge-/, '')
export const forgeFull = `${mc}-${forgeVersion}`
const [, mcMinor, mcPatch = 0] = mc.split('.').map(Number)
export const mcMinorVersion = mcMinor
export const javaVersion = mcMinor <= 16 ? 8 : mcMinor < 20 || (mcMinor === 20 && mcPatch < 5) ? 17 : 21
// Forge 1.17+ installs a library-based launcher (run.bat / run.sh) instead of a runnable jar.
const modernForge = mcMinor >= 17
const isWin = process.platform === 'win32'

export const serverDir = () => path.join(RUN_DIR, `server-${mc}`)

export async function ensureJava() {
  const home = path.join(CACHE_DIR, `jre${javaVersion}`)
  const find = () => {
    if (!fs.existsSync(home)) return null
    for (const d of fs.readdirSync(home)) {
      const exe = path.join(home, d, 'bin', isWin ? 'java.exe' : 'java')
      if (fs.existsSync(exe)) return exe
    }
    return null
  }
  if (find()) return find()
  const os = isWin ? 'windows' : process.platform === 'darwin' ? 'mac' : 'linux'
  const url = `https://api.adoptium.net/v3/binary/latest/${javaVersion}/ga/${os}/x64/jre/hotspot/normal/eclipse`
  console.log(`Downloading Java ${javaVersion} JRE (${os})...`)
  const res = await fetch(url, { redirect: 'follow' })
  if (!res.ok) throw new Error(`JRE download failed: HTTP ${res.status}`)
  fs.mkdirSync(home, { recursive: true })
  const archive = path.join(home, isWin ? 'jre.zip' : 'jre.tar.gz')
  fs.writeFileSync(archive, Buffer.from(await res.arrayBuffer()))
  if (isWin) {
    execFileSync('powershell.exe', ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${archive}' -DestinationPath '${home}' -Force`], { stdio: 'inherit' })
  } else {
    execFileSync('tar', ['-xzf', archive, '-C', home], { stdio: 'inherit' })
  }
  fs.rmSync(archive)
  const exe = find()
  if (!exe) throw new Error('JRE extracted but java executable not found')
  return exe
}

/** The java arguments that start the installed Forge server, or null if it isn't installed. */
export function forgeLaunchArgs() {
  const server = serverDir()
  if (!modernForge) {
    const jar = path.join(server, `forge-${forgeFull}.jar`)
    return fs.existsSync(jar) ? ['-jar', path.basename(jar)] : null
  }
  const argsFile = path.join('libraries', 'net', 'minecraftforge', 'forge', forgeFull, isWin ? 'win_args.txt' : 'unix_args.txt')
  return fs.existsSync(path.join(server, argsFile)) ? [`@${argsFile}`] : null
}

/** Installs the Forge server if needed; returns the java arguments that start it. */
export async function ensureForge(java) {
  if (forgeLaunchArgs()) return forgeLaunchArgs()
  const server = serverDir()
  fs.mkdirSync(server, { recursive: true })
  const installer = path.join(CACHE_DIR, `forge-${forgeFull}-installer.jar`)
  if (!fs.existsSync(installer)) {
    console.log(`Downloading Forge ${forgeFull} installer...`)
    const res = await fetch(`https://maven.minecraftforge.net/net/minecraftforge/forge/${forgeFull}/forge-${forgeFull}-installer.jar`)
    if (!res.ok) throw new Error(`Forge installer download failed: HTTP ${res.status}`)
    fs.writeFileSync(installer, Buffer.from(await res.arrayBuffer()))
  }
  console.log('Installing Forge server...')
  execFileSync(java ?? await ensureJava(), ['-jar', installer, '--installServer', server], { stdio: 'inherit', cwd: server })
  const args = forgeLaunchArgs()
  if (!args) throw new Error(`Forge install in ${server} did not produce a launcher`)
  return args
}

/** The SRG-named Minecraft server jar from the Forge install (Forge 1.17+), installing Forge if needed. */
export async function minecraftSrgJar() {
  await ensureForge()
  const dir = path.join(serverDir(), 'libraries', 'net', 'minecraft', 'server')
  for (const v of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const jar = path.join(dir, v, `server-${v}-srg.jar`)
    if (fs.existsSync(jar)) return jar
  }
  throw new Error(`No SRG Minecraft jar under ${dir}`)
}

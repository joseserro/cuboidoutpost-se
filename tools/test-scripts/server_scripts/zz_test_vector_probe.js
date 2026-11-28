// priority: -100
// Test-server only. Checks Mekanism Vector Flight (mods-src/mekvectorflight): the added jetpack
// mode, mode cycling, and the thrust on a fake player. Output: "[vector] ..." lines in server.log.
ServerEvents.loaded(event => {
  try {
    let VfJetpackMode = Java.loadClass('mekanism.common.item.interfaces.IJetpackItem$JetpackMode')
    let VfVectorFlight = Java.loadClass('dev.cuboidoutpostse.mekvectorflight.VectorFlight')
    let names = []
    VfJetpackMode.values().forEach(m => names.push(m.name() + '=' + m.ordinal()))
    console.info('[vector] modes: ' + names.join(', '))
    console.info('[vector] byIndexStatic(3): ' + VfJetpackMode.byIndexStatic(3) + ', valueOf: ' + VfJetpackMode.valueOf('VECTOR'))
    let m = VfJetpackMode.NORMAL
    let cycle = [String(m)]
    for (let i = 0; i < 4; i++) { m = m.adjust(1); cycle.push(String(m)) }
    console.info('[vector] cycle +1: ' + cycle.join(' -> ') + ' | NORMAL.adjust(-1): ' + VfJetpackMode.NORMAL.adjust(-1))

    let VfFakePlayerFactory = Java.loadClass('net.minecraftforge.common.util.FakePlayerFactory')
    let VfVec3 = Java.loadClass('net.minecraft.world.phys.Vec3')
    let player = VfFakePlayerFactory.getMinecraft(event.server.overworld())
    let vector = VfJetpackMode.valueOf('VECTOR')
    let tryPitch = (pitch, shift) => {
      player.setDeltaMovement(new VfVec3(0, 0, 0))
      player.absMoveTo(player.getX(), player.getY(), player.getZ(), 0, pitch)
      player.setShiftKeyDown(shift)
      let mode = VfVectorFlight.getPlayerJetpackMode(player, vector, () => true)
      let reset = VfVectorFlight.handleJetpackMotion(player, mode, () => true)
      let v = player.getDeltaMovement()
      console.info('[vector] pitch ' + pitch + (shift ? ' sneaking' : '') + ': mode ' + mode + ', motion (' + v.x().toFixed(3) + ', ' + v.y().toFixed(3) + ', ' + v.z().toFixed(3) + '), resetFall ' + reset)
    }
    tryPitch(0, false)
    tryPitch(45, false)
    tryPitch(90, false)
    tryPitch(90, true)
    console.info('[vector] not ascending: ' + VfVectorFlight.getPlayerJetpackMode(player, vector, () => false))
  } catch (e) {
    console.error('[vector] probe failed: ' + e)
  }
})

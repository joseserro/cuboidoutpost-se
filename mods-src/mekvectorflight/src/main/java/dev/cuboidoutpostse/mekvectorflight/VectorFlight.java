package dev.cuboidoutpostse.mekvectorflight;

import java.util.function.BooleanSupplier;
import mekanism.api.text.ILangEntry;
import mekanism.common.item.interfaces.IJetpackItem;
import mekanism.common.item.interfaces.IJetpackItem.JetpackMode;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.phys.Vec3;

/**
 * Vector jetpack mode for Mekanism 10.4 (Minecraft 1.20.1), backported from Mekanism 10.7
 * (IJetpackItem.handleJetpackMotion and getPlayerJetpackMode, MIT, Copyright (c) 2017-2025 Aidan C. Brady).
 *
 * In Vector mode the jetpack thrusts along the player's "up" direction, which tilts with the head:
 * look ahead to rise straight up, look down to fly forward. Sneaking, or flying with an elytra,
 * uses the regular jetpack behaviour instead.
 *
 * Minecraft members are called by SRG name because this mod is compiled against the SRG-named
 * jar without remapping (see tools/srg-names.mjs); each call has its Mojang name in a comment.
 */
public final class VectorFlight {
   public static final String MOD_ID = "mekvectorflight";

   /** Thrust per tick; Mekanism's jetpack uses the same 0.15. */
   private static final double THRUST = 0.15;

   public static final ILangEntry LANG_VECTOR = () -> "jetpack." + MOD_ID + ".vector";
   public static final ResourceLocation HUD_ICON = new ResourceLocation(MOD_ID, "gui/hud/jetpack_vector.png");

   /** Set by JetpackModeMixin when it adds the constant to Mekanism's enum. */
   public static JetpackMode VECTOR;

   private VectorFlight() {
   }

   /** Order the mode key cycles through, as in newer Mekanism: Regular, Hover, Vector, Disabled. */
   public static JetpackMode[] cycleOrder() {
      return new JetpackMode[]{JetpackMode.NORMAL, JetpackMode.HOVER, VECTOR, JetpackMode.DISABLED};
   }

   /** Wraps IJetpackItem.getPlayerJetpackMode: Vector is active while ascending, like Regular. */
   public static JetpackMode getPlayerJetpackMode(Player player, JetpackMode mode, BooleanSupplier ascending) {
      if (mode != VECTOR || VECTOR == null) {
         return IJetpackItem.getPlayerJetpackMode(player, mode, ascending);
      }
      // isSpectator
      if (!player.m_5833_() && ascending.getAsBoolean()) {
         return VECTOR;
      }
      return JetpackMode.DISABLED;
   }

   /** Wraps IJetpackItem.handleJetpackMotion. Returns whether fall distance should be reset. */
   public static boolean handleJetpackMotion(Player player, JetpackMode mode, BooleanSupplier ascending) {
      if (mode != VECTOR || VECTOR == null) {
         return IJetpackItem.handleJetpackMotion(player, mode, ascending);
      }
      // isShiftKeyDown, isFallFlying: fall back to the regular jetpack (which also handles elytra boosting)
      if (player.m_6144_() || player.m_21255_()) {
         return IJetpackItem.handleJetpackMotion(player, JetpackMode.NORMAL, ascending);
      }
      Vec3 motion = player.m_20184_(); // getDeltaMovement
      Vec3 thrust = player.m_20289_(1F).m_82490_(THRUST); // getUpVector(1F).scale(THRUST)
      // Upstream's vertical coefficient: thrust fades as upward speed builds, instead of a hard cap.
      double vertical = Math.min(1, Math.exp(-motion.f_82480_)); // motion.y
      // setDeltaMovement(motion.add(x, y, z))
      player.m_20256_(motion.m_82520_(thrust.f_82479_, thrust.f_82480_ * vertical, thrust.f_82481_));
      return true;
   }
}

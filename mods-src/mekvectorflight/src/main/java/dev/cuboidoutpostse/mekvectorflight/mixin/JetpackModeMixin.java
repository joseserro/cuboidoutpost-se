package dev.cuboidoutpostse.mekvectorflight.mixin;

import dev.cuboidoutpostse.mekvectorflight.VectorFlight;
import java.util.Arrays;
import mekanism.api.text.EnumColor;
import mekanism.common.item.interfaces.IJetpackItem.JetpackMode;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Mutable;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/**
 * Adds a VECTOR constant to Mekanism's JetpackMode enum.
 *
 * It's appended (ordinal 3) so existing items keep their saved modes: Mekanism stores a jetpack's
 * mode as its ordinal. values(), byIndexStatic (item NBT) and getEnumConstants (the MekaSuit
 * jetpack unit's mode setting) all see it.
 */
@Mixin(value = JetpackMode.class, remap = false)
public abstract class JetpackModeMixin {
   @Shadow @Final @Mutable
   private static JetpackMode[] $VALUES;

   @Shadow @Final @Mutable
   private static JetpackMode[] MODES;

   @Inject(method = "<clinit>", at = @At("TAIL"))
   private static void mekvectorflight$addVector(CallbackInfo ci) {
      JetpackMode vector = JetpackModeInvoker.mekvectorflight$create("VECTOR", $VALUES.length, VectorFlight.LANG_VECTOR, EnumColor.ORANGE, VectorFlight.HUD_ICON);
      $VALUES = mekvectorflight$append($VALUES, vector);
      MODES = mekvectorflight$append(MODES, vector);
      VectorFlight.VECTOR = vector;
   }

   private static JetpackMode[] mekvectorflight$append(JetpackMode[] modes, JetpackMode mode) {
      JetpackMode[] out = Arrays.copyOf(modes, modes.length + 1);
      out[modes.length] = mode;
      return out;
   }

   /**
    * Overrides IIncrementalEnum.adjust (used by the mode key for jetpacks and the MekaSuit jetpack
    * unit) so modes cycle Regular, Hover, Vector, Disabled as in newer Mekanism, rather than in
    * ordinal order. Erased signature: Enum adjust(int).
    */
   @SuppressWarnings({"rawtypes", "unused"})
   public Enum adjust(int shift) {
      JetpackMode self = (JetpackMode) (Object) this;
      if (shift == 0 || VectorFlight.VECTOR == null) {
         return self.byIndex(self.ordinal() + shift);
      }
      JetpackMode[] order = VectorFlight.cycleOrder();
      int index = Arrays.asList(order).indexOf(self);
      return order[Math.floorMod(index + shift, order.length)];
   }
}

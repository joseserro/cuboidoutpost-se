package dev.cuboidoutpostse.mekvectorflight.mixin;

import mekanism.api.text.EnumColor;
import mekanism.api.text.ILangEntry;
import mekanism.common.item.interfaces.IJetpackItem.JetpackMode;
import net.minecraft.resources.ResourceLocation;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Invoker;

/** Calls JetpackMode's private enum constructor (name, ordinal, lang entry, colour, HUD icon). */
@Mixin(value = JetpackMode.class, remap = false)
public interface JetpackModeInvoker {
   @Invoker("<init>")
   static JetpackMode mekvectorflight$create(String name, int ordinal, ILangEntry langEntry, EnumColor color, ResourceLocation hudIcon) {
      throw new AssertionError();
   }
}

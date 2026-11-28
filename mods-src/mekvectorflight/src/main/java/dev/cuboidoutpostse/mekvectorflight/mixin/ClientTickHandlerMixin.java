package dev.cuboidoutpostse.mekvectorflight.mixin;

import dev.cuboidoutpostse.mekvectorflight.VectorFlight;
import java.util.function.BooleanSupplier;
import mekanism.common.item.interfaces.IJetpackItem;
import mekanism.common.item.interfaces.IJetpackItem.JetpackMode;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

/**
 * Mekanism's client tick for the local player, who moves client-side:
 *  - isJetpackInUse treats Vector like Regular (in use while jump is held), which turns on the
 *    motion below, the jetpack sound and flame particles, and tells the server the jetpack is on;
 *  - the jetpack mode and motion go through VectorFlight, as in CommonPlayerTickHandlerMixin.
 * The target is named as a string because it's a client-only class.
 */
@Pseudo
@Mixin(targets = "mekanism.client.ClientTickHandler", remap = false)
public abstract class ClientTickHandlerMixin {
   @Redirect(
      method = "isJetpackInUse",
      at = @At(
         value = "INVOKE",
         target = "Lmekanism/common/item/interfaces/IJetpackItem;getJetpackMode(Lnet/minecraft/world/item/ItemStack;)Lmekanism/common/item/interfaces/IJetpackItem$JetpackMode;"
      )
   )
   private static JetpackMode mekvectorflight$modeForInUse(IJetpackItem item, ItemStack stack) {
      JetpackMode mode = item.getJetpackMode(stack);
      return mode == VectorFlight.VECTOR && mode != null ? JetpackMode.NORMAL : mode;
   }

   @Redirect(
      method = "tickStart",
      at = @At(
         value = "INVOKE",
         target = "Lmekanism/common/item/interfaces/IJetpackItem;getPlayerJetpackMode(Lnet/minecraft/world/entity/player/Player;Lmekanism/common/item/interfaces/IJetpackItem$JetpackMode;Ljava/util/function/BooleanSupplier;)Lmekanism/common/item/interfaces/IJetpackItem$JetpackMode;"
      )
   )
   private JetpackMode mekvectorflight$playerJetpackMode(Player player, JetpackMode mode, BooleanSupplier ascending) {
      return VectorFlight.getPlayerJetpackMode(player, mode, ascending);
   }

   @Redirect(
      method = "tickStart",
      at = @At(
         value = "INVOKE",
         target = "Lmekanism/common/item/interfaces/IJetpackItem;handleJetpackMotion(Lnet/minecraft/world/entity/player/Player;Lmekanism/common/item/interfaces/IJetpackItem$JetpackMode;Ljava/util/function/BooleanSupplier;)Z"
      )
   )
   private boolean mekvectorflight$jetpackMotion(Player player, JetpackMode mode, BooleanSupplier ascending) {
      return VectorFlight.handleJetpackMotion(player, mode, ascending);
   }
}

package dev.cuboidoutpostse.mekvectorflight.mixin;

import dev.cuboidoutpostse.mekvectorflight.VectorFlight;
import java.util.function.BooleanSupplier;
import mekanism.common.CommonPlayerTickHandler;
import mekanism.common.item.interfaces.IJetpackItem.JetpackMode;
import net.minecraft.world.entity.player.Player;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

/**
 * Mekanism's per-player tick (both sides; the server uses it for every player): run the jetpack
 * mode and motion through VectorFlight so Vector mode thrusts, burns hydrogen and resets fall damage.
 */
@Mixin(value = CommonPlayerTickHandler.class, remap = false)
public abstract class CommonPlayerTickHandlerMixin {
   @Redirect(
      method = "tickEnd",
      at = @At(
         value = "INVOKE",
         target = "Lmekanism/common/item/interfaces/IJetpackItem;getPlayerJetpackMode(Lnet/minecraft/world/entity/player/Player;Lmekanism/common/item/interfaces/IJetpackItem$JetpackMode;Ljava/util/function/BooleanSupplier;)Lmekanism/common/item/interfaces/IJetpackItem$JetpackMode;"
      )
   )
   private JetpackMode mekvectorflight$playerJetpackMode(Player player, JetpackMode mode, BooleanSupplier ascending) {
      return VectorFlight.getPlayerJetpackMode(player, mode, ascending);
   }

   @Redirect(
      method = "tickEnd",
      at = @At(
         value = "INVOKE",
         target = "Lmekanism/common/item/interfaces/IJetpackItem;handleJetpackMotion(Lnet/minecraft/world/entity/player/Player;Lmekanism/common/item/interfaces/IJetpackItem$JetpackMode;Ljava/util/function/BooleanSupplier;)Z"
      )
   )
   private boolean mekvectorflight$jetpackMotion(Player player, JetpackMode mode, BooleanSupplier ascending) {
      return VectorFlight.handleJetpackMotion(player, mode, ascending);
   }
}

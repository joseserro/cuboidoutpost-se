# Essentialized: Forge 1.20.1 port

This is a port of Essentialized 1.0.0 (MIT, see `LICENSE`; upstream: https://github.com/guygun1/essentialized, which targets NeoForge 1.21.1) to Minecraft 1.20.1 / Forge 47 / Java 17, for Cuboid Outpost: Splendor Edition. It's built by `npm run build` (see `tools/lib/local-mods.mjs`) into `overrides/mods/essentialized-1.20.1-1.0.1.jar`.

It started as the pack's Forge 1.16.5 port (on the `main` branch). Essential is the same version (1.5.2) on both Minecraft versions, with the same classes, so the port carries over almost unchanged.

The mixins target only Essential's own classes (`@Pseudo`, `remap = false`, `require = 0`), plus one Minecraft method named by its SRG name. No refmap is needed. If a target is missing, its hook silently does nothing instead of crashing.

## Changes from the original jar

- Recompiled for Java 17 and Forge 1.20.1: `javafml` `mods.toml`, an empty `@Mod` class, and the mixin config registered through the `MixinConfigs` manifest attribute. (The source still avoids newer Java APIs, as the 1.16.5 port needed Java 8.)
- **Hidden menu elements are mounted, then hidden.** Upstream skips mounting hidden elements (`ScreenWithProxiesHandler$Companion.mountWithProxy`). Essential 1.5.2 checks in `ScreenWithProxiesHandler.initGui` that every element was mounted, and crashes on the title screen otherwise ("Proxy element for wardrobe was never bound"; found on 1.16.5 and fixed in 1.0.1). So:
  - `ProxyElementMixin` sets the `mountingControl` state in `EssentialProxyElement.acceptNewEssentialContainer` to a constant `false`, so Essential never shows its own component.
  - It also cancels the base `handleRender` (where proxy-drawn mode draws the vanilla button) and makes `mouseClicked` (`m_6375_` on 1.20.1; `func_231044_a_` on 1.16.5) return `false`.
  - The upstream `ProxyHandlerMixin` is removed.

## Targets checked against Essential 1.5.2 (forge_1-20-1)

| Feature (config key) | Target | 1.20.1 |
|---|---|---|
| blockCoins | `CoinsManager.purchaseBundle`, `tryClaimingWelcomeCoins` | present |
| blockCoinDialog | `CoinsPurchaseModal$Companion.open` | present |
| dropPackets | `ConnectionManager.send(Packet, Consumer, TimeUnit, Long)` | present |
| hideNotices | `CosmeticNotices.getHasAnyNewCosmetics`, `getNewState`; `NoticeBannerManager.getNoticeBanners`; `SaleNoticeManager.getSaleState` | present |
| hideCosmetics | `CosmeticsRenderState$Live.wearablesManager` | present |
| disableEmotes | `EmoteWheel$Companion.open`, `equipEmote` | present |
| blockPurchases | `PurchaseKt.purchaseCosmeticOrEmote*`, `purchaseAndCreateOutfitForBundle`, `purchaseSelectedBundle`, `purchaseEquippedCosmetics`, `purchaseSelectedEmote`, `giftCosmeticOrEmote`, `openPurchaseItemModal` | present |
| hideWardrobeWarning | `Wardrobe.displayCartWarningModal`, `hasUnownedItems` | present |
| hide*Button / hidePlayerPreview / hide*Flag | `EssentialProxyElement.acceptNewEssentialContainer` (RETURN), `handleRender`, `m_6375_`, `updateProxyState*`; `MenuButtonProxy`/`NoticeFlagProxy`.`handleRender`, `click*` | present (`initAfterInitialLayout` doesn't exist in 1.5.2; that hook is skipped) |

## Not verified

The hooks were checked against Essential's class files, and a dedicated-server run confirmed Forge accepts the mod file. Client-side behaviour (the hooks taking effect on the title screen, wardrobe and so on) still needs checking in-game on 1.20.1. Essential downloads and updates its real jar at runtime, so its internals could change in a later Essential update.

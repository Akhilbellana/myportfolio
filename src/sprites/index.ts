export {
  SECTION_CONTEXT_ANIMATIONS,
  SPRITE_ASSETS,
  SPRITE_SYSTEM_CONFIG,
  getActiveAttributions,
  isAnimationReady,
  isAssetReady,
  resolveAnimationSrc,
} from './registry'

export { CompanionOverlay } from './CompanionOverlay'
export type { CompanionOverlayProps } from './CompanionOverlay'

export { LavaGolemEncounter } from './LavaGolemEncounter'
export type { LavaGolemEncounterProps } from './LavaGolemEncounter'

export { SpriteRenderer } from './SpriteRenderer'
export type { SpriteRendererProps } from './SpriteRenderer'

export { useSpriteCompanion } from './useSpriteCompanion'
export { useSpriteScrollBridge } from './useSpriteScrollBridge'

export {
  CharacterSelector,
  DEFAULT_SONIC_CHARACTER,
  HeroSuperSonic,
  SONIC_ROSTER,
  SONIC_STORAGE_KEY,
  SonicCompanionOverlay,
  computeCompanionLaneX,
  getSonicCharacter,
  useSonicCharacterSelection,
} from './sonic'
export type {
  CharacterSelectorProps,
  SonicCharacterEntry,
  SonicCharacterId,
  SonicCompanionOverlayProps,
  SonicStripClip,
} from './sonic'

export type {
  AssetAttribution,
  AssetKind,
  CompanionState,
  EncounterPhase,
  GifAnimationDef,
  PortfolioSectionId,
  SpriteAnimationDef,
  SpriteAssetEntry,
  SpriteAssetId,
  SpriteScrollSnapshot,
  SpriteSheetAnimationDef,
  SpriteSystemConfig,
} from './types'

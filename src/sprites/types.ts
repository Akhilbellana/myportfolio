/**
 * Core type contracts for the modular interactive sprite system.
 *
 * Supports both:
 * 1. Transparent PNG sprite sheets (`kind: 'spritesheet'`) stepped via CSS background-position.
 * 2. Unmodified animated GIF assets (`kind: 'gif'`) rendered as <img> to respect
 *    non-derivative licenses (no slicing or re-encoding).
 */

export type AssetKind = 'spritesheet' | 'gif'

export type CompanionState =
  | 'idle'
  | 'run'
  | 'jump'
  | 'double-jump'
  | 'fall'
  | 'hit'
  | 'wall-jump'
  | 'celebrate'
  | 'read'
  | 'work'
  | 'level-up'
  | 'victory'
  | 'sprint'
  | 'wave'

export type EncounterPhase =
  | 'hidden'
  | 'appearing'
  | 'attacking'
  | 'impact'
  | 'disappearing'

export type PortfolioSectionId =
  | 'about-me'
  | 'education'
  | 'projects'
  | 'skills'
  | 'coursework'
  | 'certifications'
  | 'achievements'
  | 'coding-profiles'
  | 'contact'

export type SpriteAssetId = 'companion' | 'lava-golem' | 'electric-fx' | 'portal-fx'

export interface AssetAttribution {
  title: string
  author: string
  sourceUrl: string
  license: string
  licenseUrl: string | null
  requiresAttribution: boolean
  allowCommercial: boolean | null
  allowDerivatives: boolean | null
  permissionConfirmed: boolean
  notes?: string
}

/**
 * Single animation clip inside a transparent PNG sprite sheet.
 * Every numeric value comes from verified source image inspection.
 */
export interface SpriteSheetAnimationDef {
  kind: 'spritesheet'
  /** Frame cell width in source pixels */
  frameWidth: number
  /** Frame cell height in source pixels */
  frameHeight: number
  /** Number of frames in this sequence */
  frameCount: number
  /** Playback rate in frames per second */
  fps: number
  /** Zero-based row index in the sheet */
  row: number
  /** Zero-based starting column index */
  startCol: number
  /** Total columns in the sheet (used for multi-row wrapping) */
  columns: number
  /** Horizontal pixel offset inside the sheet before the first cell */
  offsetX?: number
  /** Vertical pixel offset inside the sheet before the first cell */
  offsetY?: number
  /** Optional gap between frame cells in source pixels */
  gapX?: number
  /** Optional gap between rows in source pixels */
  gapY?: number
  /** Whether the animation loops continuously */
  loop: boolean
  /** Natural horizontal orientation of the drawn sprite */
  facing: 'right' | 'left'
  /** Use pixelated scaling for crisp retro art */
  pixelated?: boolean
  /** Optional CSS mix-blend-mode for glowing FX layers (e.g. 'screen') */
  blendMode?: React.CSSProperties['mixBlendMode']
  /** Optional override sprite sheet path (when each state lives in its own PNG strip) */
  srcOverride?: string
  /** Full sheet image dimensions in source pixels */
  sheetWidth: number
  sheetHeight: number
}

/**
 * Unmodified animated GIF animation entry.
 * Never sliced or re-encoded — safe for assets where derivatives are restricted.
 */
export interface GifAnimationDef {
  kind: 'gif'
  /** Local asset path under /sprites/ (never an expiring remote token URL) */
  src: string
  /** Natural pixel width of the GIF */
  naturalWidth: number
  /** Natural pixel height of the GIF */
  naturalHeight: number
  /** Playback duration in ms for one-shot events */
  durationMs: number | null
  /** Whether the asset loops while mounted */
  loop: boolean
  /** Natural horizontal orientation of the drawn character */
  facing: 'right' | 'left'
  /** Use pixelated scaling for crisp pixel-art GIFs */
  pixelated?: boolean
  /** Optional CSS mix-blend-mode */
  blendMode?: React.CSSProperties['mixBlendMode']
}

export type SpriteAnimationDef = SpriteSheetAnimationDef | GifAnimationDef

export interface SpriteAssetEntry<TState extends string = string> {
  id: SpriteAssetId
  role: string
  /** Default local public path (e.g. '/sprites/vg-idle.png') */
  src: string | null
  /** Asset format */
  kind: AssetKind | null
  /** Explicit license & creator metadata */
  attribution: AssetAttribution
  /** Verified animation definitions keyed by state name */
  animations: Partial<Record<TState, SpriteAnimationDef>>
}

export interface SpriteScrollSnapshot {
  /** Normalized progress across the active horizontal stage (or mobile vertical track), 0..1 */
  progress: number
  /** Signed movement velocity in progress units per second */
  velocity: number
  /** Last non-zero travel direction: 1 (forward/right) or -1 (reverse/left) */
  direction: 1 | -1
  /** True while user scroll delta is actively changing */
  isScrolling: boolean
  /** Which layout mode produced this snapshot */
  mode: 'horizontal-stage' | 'vertical-mobile'
  /** Active section index (0..7) if currently inside the sticky resume stage */
  activePanelIndex: number | null
  /** Current region of the page */
  region: 'hero' | 'stage' | 'contact'
}

export interface SpriteSystemConfig {
  /** Multiplier applied to playback FPS of sprite-sheet animations */
  speedMultiplier: number
  /** Idle timeout after the last scroll movement (ms) */
  scrollIdleDelayMs: number
  /** Click burst / jump lock cooldown after animation completes (ms) */
  interactionCooldownMs: number
  /** Consecutive rapid-or-deliberate interactions needed to trigger the Golem Easter egg */
  easterEggTriggerClicks: number
  /** Time window (ms) within which deliberate clicks count toward the Easter egg trigger */
  easterEggWindowMs: number
  /** Default rendered height (px) per breakpoint; width preserves aspect ratio */
  companionHeight: {
    desktop: number
    tablet: number
    mobile: number
  }
  /** LocalStorage key storing the user's enable/disable preference */
  storageKey: string
}

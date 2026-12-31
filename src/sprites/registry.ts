import {
  CompanionState,
  PortfolioSectionId,
  SpriteAnimationDef,
  SpriteAssetEntry,
  SpriteAssetId,
  SpriteSystemConfig,
} from './types'

/**
 * Centralized sprite system configuration.
 * All paths, verified dimensions, frame counts, FPS values, and CC0 attributions live here.
 *
 * Every asset in `public/sprites/` is CC0 1.0 (Public Domain) — safe for portfolio and
 * commercial use with zero licensing restrictions. Attribution is preserved as good practice.
 */
export const SPRITE_SYSTEM_CONFIG: SpriteSystemConfig = {
  speedMultiplier: 1,
  scrollIdleDelayMs: 140,
  interactionCooldownMs: 120,
  easterEggTriggerClicks: 2,
  easterEggWindowMs: 450,
  companionHeight: {
    desktop: 52,
    tablet: 46,
    mobile: 40,
  },
  storageKey: 'akhil-portfolio-sprites-enabled',
}

export const SPRITE_ASSETS: {
  companion: SpriteAssetEntry<CompanionState>
  'lava-golem': SpriteAssetEntry<'attack'>
  'electric-fx': SpriteAssetEntry<'burst' | 'strike'>
  'portal-fx': SpriteAssetEntry<'appear' | 'disappear'>
} = {
  companion: {
    id: 'companion',
    role: 'Main interactive scroll-tracking companion (Virtual Guy — Pixel Adventure 1)',
    src: '/sprites/vg-idle.png',
    kind: 'spritesheet',
    attribution: {
      title: 'Pixel Adventure 1 — Virtual Guy',
      author: 'Pixel Frog',
      sourceUrl: 'https://pixel-frog.itch.io/pixel-adventure-1',
      license: 'CC0 1.0 Universal (Public Domain)',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      requiresAttribution: false,
      allowCommercial: true,
      allowDerivatives: true,
      permissionConfirmed: true,
      notes: 'Verified transparent PNG strips (32x32 px per frame, designed for 20 FPS).',
    },
    animations: {
      idle: {
        kind: 'spritesheet',
        srcOverride: '/sprites/vg-idle.png',
        frameWidth: 32,
        frameHeight: 32,
        frameCount: 11,
        fps: 15,
        row: 0,
        startCol: 0,
        columns: 11,
        loop: true,
        facing: 'right',
        pixelated: true,
        sheetWidth: 352,
        sheetHeight: 32,
      },
      run: {
        kind: 'spritesheet',
        srcOverride: '/sprites/vg-run.png',
        frameWidth: 32,
        frameHeight: 32,
        frameCount: 12,
        fps: 20,
        row: 0,
        startCol: 0,
        columns: 12,
        loop: true,
        facing: 'right',
        pixelated: true,
        sheetWidth: 384,
        sheetHeight: 32,
      },
      jump: {
        kind: 'spritesheet',
        srcOverride: '/sprites/vg-jump.png',
        frameWidth: 32,
        frameHeight: 32,
        frameCount: 1,
        fps: 12,
        row: 0,
        startCol: 0,
        columns: 1,
        loop: true,
        facing: 'right',
        pixelated: true,
        sheetWidth: 32,
        sheetHeight: 32,
      },
      'double-jump': {
        kind: 'spritesheet',
        srcOverride: '/sprites/vg-double-jump.png',
        frameWidth: 32,
        frameHeight: 32,
        frameCount: 6,
        fps: 20,
        row: 0,
        startCol: 0,
        columns: 6,
        loop: false,
        facing: 'right',
        pixelated: true,
        sheetWidth: 192,
        sheetHeight: 32,
      },
      fall: {
        kind: 'spritesheet',
        srcOverride: '/sprites/vg-fall.png',
        frameWidth: 32,
        frameHeight: 32,
        frameCount: 1,
        fps: 12,
        row: 0,
        startCol: 0,
        columns: 1,
        loop: true,
        facing: 'right',
        pixelated: true,
        sheetWidth: 32,
        sheetHeight: 32,
      },
      hit: {
        kind: 'spritesheet',
        srcOverride: '/sprites/vg-hit.png',
        frameWidth: 32,
        frameHeight: 32,
        frameCount: 7,
        fps: 18,
        row: 0,
        startCol: 0,
        columns: 7,
        loop: false,
        facing: 'right',
        pixelated: true,
        sheetWidth: 224,
        sheetHeight: 32,
      },
      'wall-jump': {
        kind: 'spritesheet',
        srcOverride: '/sprites/vg-wall-jump.png',
        frameWidth: 32,
        frameHeight: 32,
        frameCount: 5,
        fps: 16,
        row: 0,
        startCol: 0,
        columns: 5,
        loop: true,
        facing: 'right',
        pixelated: true,
        sheetWidth: 160,
        sheetHeight: 32,
      },
    },
  },
  'lava-golem': {
    id: 'lava-golem',
    role: 'Optional hidden Easter egg encounter (Fire Golem)',
    src: '/sprites/fire-golem.png',
    kind: 'spritesheet',
    attribution: {
      title: 'Fire Golem',
      author: 'OpenGameArt Contributor',
      sourceUrl: 'https://opengameart.org/content/fire-golem',
      license: 'CC0 1.0 Universal (Public Domain)',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      requiresAttribution: false,
      allowCommercial: true,
      allowDerivatives: true,
      permissionConfirmed: true,
      notes: 'Verified 64x64 transparent PNG arranged as a 2x2 grid of 32x32 px frames (4 frames).',
    },
    animations: {
      attack: {
        kind: 'spritesheet',
        frameWidth: 32,
        frameHeight: 32,
        frameCount: 4,
        fps: 8,
        row: 0,
        startCol: 0,
        columns: 2,
        loop: true,
        facing: 'left',
        pixelated: true,
        sheetWidth: 64,
        sheetHeight: 64,
      },
    },
  },
  'electric-fx': {
    id: 'electric-fx',
    role: 'Electric burst and vertical lightning strike FX',
    src: '/sprites/electric-burst.png',
    kind: 'spritesheet',
    attribution: {
      title: '2D Spell Effects (fx8_lighteningBall & fx1_blue_topEffect)',
      author: 'Martin Jelinek (Mikodrak)',
      sourceUrl: 'https://opengameart.org/content/2d-spell-effects',
      license: 'CC0 1.0 Universal (Public Domain)',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      requiresAttribution: false,
      allowCommercial: true,
      allowDerivatives: true,
      permissionConfirmed: true,
      notes: 'Packed verbatim from individual transparent PNG frames into horizontal strips.',
    },
    animations: {
      burst: {
        kind: 'spritesheet',
        srcOverride: '/sprites/electric-burst.png',
        frameWidth: 56,
        frameHeight: 65,
        frameCount: 20,
        fps: 28,
        row: 0,
        startCol: 0,
        columns: 20,
        loop: false,
        facing: 'right',
        pixelated: false,
        blendMode: 'screen',
        sheetWidth: 1120,
        sheetHeight: 65,
      },
      strike: {
        kind: 'spritesheet',
        srcOverride: '/sprites/lightning-strike.png',
        frameWidth: 98,
        frameHeight: 203,
        frameCount: 22,
        fps: 26,
        row: 0,
        startCol: 0,
        columns: 22,
        loop: false,
        facing: 'right',
        pixelated: false,
        blendMode: 'screen',
        sheetWidth: 2156,
        sheetHeight: 203,
      },
    },
  },
  'portal-fx': {
    id: 'portal-fx',
    role: 'Retro pop-in / vanish puff for Easter egg encounter',
    src: '/sprites/fx-appearing.png',
    kind: 'spritesheet',
    attribution: {
      title: 'Pixel Adventure 1 — Appearing & Disappearing FX',
      author: 'Pixel Frog',
      sourceUrl: 'https://pixel-frog.itch.io/pixel-adventure-1',
      license: 'CC0 1.0 Universal (Public Domain)',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      requiresAttribution: false,
      allowCommercial: true,
      allowDerivatives: true,
      permissionConfirmed: true,
      notes: 'Verified 672x96 transparent PNG strips (7 frames of 96x96 px each).',
    },
    animations: {
      appear: {
        kind: 'spritesheet',
        srcOverride: '/sprites/fx-appearing.png',
        frameWidth: 96,
        frameHeight: 96,
        frameCount: 7,
        fps: 18,
        row: 0,
        startCol: 0,
        columns: 7,
        loop: false,
        facing: 'right',
        pixelated: true,
        sheetWidth: 672,
        sheetHeight: 96,
      },
      disappear: {
        kind: 'spritesheet',
        srcOverride: '/sprites/fx-disappearing.png',
        frameWidth: 96,
        frameHeight: 96,
        frameCount: 7,
        fps: 18,
        row: 0,
        startCol: 0,
        columns: 7,
        loop: false,
        facing: 'right',
        pixelated: true,
        sheetWidth: 672,
        sheetHeight: 96,
      },
    },
  },
}

/**
 * Extensible mapping from portfolio sections to future contextual companion states.
 * Missing states safely fall back to `'idle'` without inventing frames.
 */
export const SECTION_CONTEXT_ANIMATIONS: Partial<Record<PortfolioSectionId, CompanionState>> = {
  education: 'read',
  projects: 'work',
  skills: 'level-up',
  certifications: 'celebrate',
  achievements: 'victory',
  'coding-profiles': 'sprint',
  contact: 'wave',
}

/** Guard: verifies an asset is approved, has a local path, and declares a valid format. */
export function isAssetReady(asset: SpriteAssetEntry<string>): boolean {
  return Boolean(
    asset.attribution.permissionConfirmed &&
      asset.src &&
      (asset.kind === 'spritesheet' || asset.kind === 'gif')
  )
}

/** Guard: verifies a specific animation clip is usable and matches its asset format. */
export function isAnimationReady(
  asset: SpriteAssetEntry<string>,
  animation?: SpriteAnimationDef | null
): animation is SpriteAnimationDef {
  if (!isAssetReady(asset) || !animation) return false
  if (animation.kind === 'spritesheet') {
    if (asset.kind !== 'spritesheet') return false
    return (
      animation.frameWidth > 0 &&
      animation.frameHeight > 0 &&
      animation.frameCount > 0 &&
      animation.fps > 0 &&
      animation.columns > 0 &&
      animation.sheetWidth > 0 &&
      animation.sheetHeight > 0
    )
  }
  return Boolean(animation.src && animation.naturalWidth > 0 && animation.naturalHeight > 0)
}

/** Resolves an asset's local source path for a given animation definition. */
export function resolveAnimationSrc(
  asset: SpriteAssetEntry<string>,
  animation: SpriteAnimationDef
): string | null {
  if (animation.kind === 'gif') return animation.src || asset.src
  return animation.srcOverride ?? asset.src
}

/** Returns attribution records for all currently active (approved) assets. */
export function getActiveAttributions(): Array<{
  id: SpriteAssetId
  title: string
  author: string
  sourceUrl: string
  license: string
  licenseUrl: string | null
}> {
  return (Object.values(SPRITE_ASSETS) as SpriteAssetEntry<string>[])
    .filter((asset) => isAssetReady(asset))
    .map((asset) => ({
      id: asset.id,
      title: asset.attribution.title,
      author: asset.attribution.author,
      sourceUrl: asset.attribution.sourceUrl,
      license: asset.attribution.license,
      licenseUrl: asset.attribution.licenseUrl,
    }))
}

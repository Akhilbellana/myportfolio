export type SonicCharacterId =
  | 'classic-sonic'
  | 'super-sonic'
  | 'shadow'
  | 'hyper-sonic'
  | 'dark-sonic'
  | 'metal-sonic'
  | 'silver'
  | 'blaze'

export interface SonicStripClip {
  src: string
  frameWidth: number
  frameHeight: number
  frameCount: number
  fps: number
  sheetWidth: number
  sheetHeight: number
  loop: boolean
}

export interface SonicCharacterEntry {
  id: SonicCharacterId
  name: string
  shortLabel: string
  sourceSheet: string
  previewSrc: string
  accent: string
  facing: 'right' | 'left'
  /** Animated strips when extracted from a multi-frame sheet; single-pose characters use `poseSrc`. */
  idle?: SonicStripClip
  run?: SonicStripClip
  sprint?: SonicStripClip
  /** Single crisp pose PNG for roster characters (animated with smooth bob/lean/glow while scrolling). */
  poseSrc?: string
  poseWidth?: number
  poseHeight?: number
  /** Visual motion style while scrolling for single-pose characters. */
  motionStyle: 'run-cycle' | 'hover-glide' | 'speed-dash' | 'float-glow'
}

export const SONIC_STORAGE_KEY = 'akhil-portfolio-sonic-character'
export const DEFAULT_SONIC_CHARACTER: SonicCharacterId = 'classic-sonic'

/**
 * Centralized character registry for all characters extracted cleanly from the user's
 * uploaded sprite sheets (original sheets kept unchanged).
 */
export const SONIC_ROSTER: SonicCharacterEntry[] = [
  {
    id: 'classic-sonic',
    name: 'Classic Sonic',
    shortLabel: 'SONIC',
    sourceSheet: 'uploaded_media_0 (Classic Sonic sheet)',
    previewSrc: '/sprites/sonic/classic-sonic-preview.png',
    accent: '#4f8cff',
    facing: 'right',
    idle: {
      src: '/sprites/sonic/classic-sonic-idle.png',
      frameWidth: 44,
      frameHeight: 44,
      frameCount: 4,
      fps: 5,
      sheetWidth: 176,
      sheetHeight: 44,
      loop: true,
    },
    run: {
      src: '/sprites/sonic/classic-sonic-run.png',
      frameWidth: 44,
      frameHeight: 44,
      frameCount: 8,
      fps: 15,
      sheetWidth: 352,
      sheetHeight: 44,
      loop: true,
    },
    sprint: {
      src: '/sprites/sonic/classic-sonic-sprint.png',
      frameWidth: 44,
      frameHeight: 44,
      frameCount: 4,
      fps: 18,
      sheetWidth: 176,
      sheetHeight: 44,
      loop: true,
    },
    motionStyle: 'run-cycle',
  },
  {
    id: 'super-sonic',
    name: 'Super Sonic',
    shortLabel: 'SUPER',
    sourceSheet: 'uploaded_media_1 (RIYO sheet, Row 5)',
    previewSrc: '/sprites/sonic/super-sonic.png',
    accent: '#ffd84d',
    facing: 'right',
    poseSrc: '/sprites/sonic/super-sonic.png',
    poseWidth: 44,
    poseHeight: 48,
    motionStyle: 'hover-glide',
  },
  {
    id: 'shadow',
    name: 'Shadow',
    shortLabel: 'SHADOW',
    sourceSheet: 'uploaded_media_1 (RIYO sheet, Row 5)',
    previewSrc: '/sprites/sonic/shadow.png',
    accent: '#ff4b5c',
    facing: 'right',
    poseSrc: '/sprites/sonic/shadow.png',
    poseWidth: 44,
    poseHeight: 48,
    motionStyle: 'speed-dash',
  },
  {
    id: 'hyper-sonic',
    name: 'Hyper Sonic',
    shortLabel: 'HYPER',
    sourceSheet: 'uploaded_media_1 (RIYO sheet, Row 5)',
    previewSrc: '/sprites/sonic/hyper-sonic.png',
    accent: '#e2f4ff',
    facing: 'right',
    poseSrc: '/sprites/sonic/hyper-sonic.png',
    poseWidth: 44,
    poseHeight: 48,
    motionStyle: 'float-glow',
  },
  {
    id: 'dark-sonic',
    name: 'Dark Sonic',
    shortLabel: 'DARK',
    sourceSheet: 'uploaded_media_1 (RIYO sheet, Row 5)',
    previewSrc: '/sprites/sonic/dark-sonic.png',
    accent: '#9c8cff',
    facing: 'right',
    poseSrc: '/sprites/sonic/dark-sonic.png',
    poseWidth: 44,
    poseHeight: 48,
    motionStyle: 'speed-dash',
  },
  {
    id: 'metal-sonic',
    name: 'Metal Sonic',
    shortLabel: 'METAL',
    sourceSheet: 'Screenshot 2026-12-31 142755.png (Row 2)',
    previewSrc: '/sprites/sonic/metal-sonic.png',
    accent: '#5ad1ff',
    facing: 'right',
    poseSrc: '/sprites/sonic/metal-sonic.png',
    poseWidth: 44,
    poseHeight: 48,
    motionStyle: 'hover-glide',
  },
  {
    id: 'silver',
    name: 'Silver',
    shortLabel: 'SILVER',
    sourceSheet: 'Screenshot 2026-12-31 142755.png (Row 1)',
    previewSrc: '/sprites/sonic/silver.png',
    accent: '#66f0d6',
    facing: 'right',
    poseSrc: '/sprites/sonic/silver.png',
    poseWidth: 44,
    poseHeight: 48,
    motionStyle: 'float-glow',
  },
  {
    id: 'blaze',
    name: 'Blaze',
    shortLabel: 'BLAZE',
    sourceSheet: 'Screenshot 2026-12-31 142755.png (Row 1)',
    previewSrc: '/sprites/sonic/blaze.png',
    accent: '#c084ff',
    facing: 'right',
    poseSrc: '/sprites/sonic/blaze.png',
    poseWidth: 44,
    poseHeight: 48,
    motionStyle: 'speed-dash',
  },
]

export function getSonicCharacter(id: SonicCharacterId): SonicCharacterEntry {
  return SONIC_ROSTER.find((c) => c.id === id) ?? SONIC_ROSTER[0]
}

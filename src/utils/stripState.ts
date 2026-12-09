export interface StripGeo {
  W: number
  H: number
  S: number
  CY: number
  vert: boolean
}

export const stripState: {
  pos: number
  stride: number
  n: number
  seek: ((t: number | null) => void) | null
  geo: StripGeo | null
} = {
  pos: 0,
  stride: 1,
  n: 1,
  seek: null,
  geo: null,
}

export function computeHeroStripGeo(W: number, H: number): { S: number; CY: number } {
  return {
    S: Math.round(Math.max(190, Math.min(300, W * 0.19, H * 0.32))),
    CY: Math.round(H * 0.45),
  }
}


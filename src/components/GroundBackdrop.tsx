import React from 'react'

const GROUND_GRADIENTS = [
  'radial-gradient(52% 34% at 32% -6%, rgba(128, 56, 242, 0.34), transparent 72%)',
  'radial-gradient(56% 36% at 70% -8%, rgba(0, 168, 153, 0.24), transparent 72%)',
  'radial-gradient(90% 46% at 50% -8%, rgba(41, 59, 255, 0.42), transparent 74%)',
  'radial-gradient(60% 46% at 4% 108%, rgba(168, 33, 117, 0.3), transparent 72%)',
  'radial-gradient(46% 40% at 28% 112%, rgba(230, 92, 26, 0.2), transparent 72%)',
  'radial-gradient(60% 46% at 100% 108%, rgba(0, 168, 153, 0.24), transparent 72%)',
  'radial-gradient(40% 36% at 78% 112%, rgba(41, 59, 255, 0.2), transparent 72%)',
  'linear-gradient(#0D0C11, #070609)',
].join(',')

const NOISE_SVG = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='220' height='220' filter='url(%23n)'/></svg>")`

const BEAM_MASK = 'radial-gradient(60% 56% at 46% 48%, #000, transparent 74%)'

export const GroundBackdrop: React.FC<{ beam?: boolean }> = ({ beam = true }) => {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        background: GROUND_GRADIENTS,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.1,
          mixBlendMode: 'overlay',
          backgroundSize: 220,
          backgroundImage: NOISE_SVG,
        }}
      />
      {beam && (
        <div
          className="hidden min-[1200px]:block"
          style={{
            position: 'absolute',
            left: 0,
            top: -150,
            width: '72%',
            height: 820,
            opacity: 0.85,
            filter: 'blur(7px)',
            background:
              'repeating-linear-gradient(112deg, rgba(255, 255, 255, 0.16) 0 54px, transparent 54px 130px)',
            WebkitMaskImage: BEAM_MASK,
            maskImage: BEAM_MASK,
          }}
        />
      )}
    </div>
  )
}


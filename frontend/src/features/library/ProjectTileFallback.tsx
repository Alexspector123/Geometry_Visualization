import type { CanvaKind } from '@/interface';

const KIND_COLOUR: Record<CanvaKind, string> = {
  '2d': 'var(--plot-1)',
  '3d': 'var(--plot-3)',
  geometry: 'var(--plot-2)',
};

// Tile fallback in case thumbnail_url is empty
export function ProjectTileFallback({ kind }: { kind: CanvaKind }) {
  const colour = KIND_COLOUR[kind];
  const label =
    kind === '3d' ? '3D surface' : kind === 'geometry' ? 'Geometry construction' : '2D graph';

  return (
    <svg
      viewBox='0 0 200 125'
      preserveAspectRatio='none'
      role='img'
      aria-label={`${label}, no thumbnail saved`}
      className='size-full'
    >
      <g stroke='var(--guide)' strokeWidth={1} opacity={0.35}>
        {[25, 50, 75, 100, 125, 150, 175].map((x) => (
          <line key={x} x1={x} y1={0} x2={x} y2={125} />
        ))}
        {[25, 50, 75, 100].map((y) => (
          <line key={y} x1={0} y1={y} x2={200} y2={y} />
        ))}
      </g>
      <line
        x1={0}
        y1={62.5}
        x2={200}
        y2={62.5}
        stroke='var(--guide)'
        strokeWidth={1.2}
        opacity={0.65}
      />
      <line
        x1={100}
        y1={0}
        x2={100}
        y2={125}
        stroke='var(--guide)'
        strokeWidth={1.2}
        opacity={0.65}
      />

      {kind === 'geometry' ? (
        <>
          <circle
            cx={104}
            cy={55}
            r={42}
            fill='none'
            stroke='var(--guide)'
            strokeWidth={1.2}
            strokeDasharray='3 3'
          />
          <polygon
            points='40,85 165,85 104,20'
            fill='none'
            stroke={colour}
            strokeWidth={2}
            strokeLinejoin='round'
          />
          <circle cx={40} cy={85} r={3} fill={colour} />
          <circle cx={165} cy={85} r={3} fill={colour} />
          <circle cx={104} cy={20} r={3} fill={colour} />
        </>
      ) : kind === '3d' ? (
        <>
          <path
            d='M 20 85 Q 70 55 100 70 T 180 50'
            fill='none'
            stroke={colour}
            strokeWidth={2.4}
            strokeLinecap='round'
          />
          <path
            d='M 20 50 Q 70 78 100 62 T 180 85'
            fill='none'
            stroke={colour}
            strokeWidth={1.4}
            strokeLinecap='round'
            opacity={0.5}
          />
        </>
      ) : (
        <path
          d='M 10 70 Q 55 15 100 65 T 190 55'
          fill='none'
          stroke={colour}
          strokeWidth={2.4}
          strokeLinecap='round'
        />
      )}
    </svg>
  );
}

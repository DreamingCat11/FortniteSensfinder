import type { RadarPoint } from '../lib/sens';

export function Radar({ points }: { points: RadarPoint[] }) {
  const cx = 160;
  const cy = 124;
  const radius = 78;

  const angleFor = (index: number) =>
    -Math.PI / 2 + (index * Math.PI * 2) / points.length;

  const at = (index: number, scale: number): [number, number] => {
    const angle = angleFor(index);
    return [cx + Math.cos(angle) * radius * scale, cy + Math.sin(angle) * radius * scale];
  };

  const polygon = (scale: number) =>
    points.map((_, index) => at(index, scale).join(',')).join(' ');

  const shape = points
    .map((point, index) => at(index, Math.max(0.06, point.value)).join(','))
    .join(' ');

  return (
    <div className="radar">
      <svg viewBox="0 0 320 266" role="img" aria-label="Dein Aim-Profil als Netzdiagramm">
        {[0.25, 0.5, 0.75, 1].map((scale) => (
          <polygon key={scale} points={polygon(scale)} className="radar-grid" />
        ))}

        {points.map((point, index) => {
          const [x, y] = at(index, 1);
          return (
            <line
              key={`axis-${point.label}`}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              className="radar-axis"
            />
          );
        })}

        <polygon points={shape} className="radar-shape" />

        {points.map((point, index) => {
          const [x, y] = at(index, Math.max(0.06, point.value));
          return (
            <circle key={`dot-${point.label}`} cx={x} cy={y} r={3.5} className="radar-dot" />
          );
        })}

        {points.map((point, index) => {
          const [x, y] = at(index, 1.24);
          const angle = angleFor(index);
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const anchor: 'middle' | 'start' | 'end' =
            Math.abs(cos) < 0.3 ? 'middle' : cos > 0 ? 'start' : 'end';
          const offset = sin > 0.6 ? 10 : sin < -0.6 ? -5 : 4;

          return (
            <g key={`label-${point.label}`}>
              <text
                x={x}
                y={y + offset}
                textAnchor={anchor}
                className="radar-label"
              >
                {point.label.toUpperCase()}
              </text>
              <text
                x={x}
                y={y + offset + 13}
                textAnchor={anchor}
                className="radar-value"
              >
                {Math.round(point.value * 100)}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

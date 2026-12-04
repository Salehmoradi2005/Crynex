/** Plain SVG: far cheaper than a chart instance per table row. */
export function Sparkline({ data, width = 120, height = 36 }: { data: number[]; width?: number; height?: number }) {
  if (data.length < 2) return <span className="text-muted">—</span>;
  const min = Math.min(...data);
  const range = Math.max(...data) - min;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = range === 0 ? height / 2 : height - 2 - ((v - min) / range) * (height - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const up = data[data.length - 1] >= data[0];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`7 day trend: ${up ? "up" : "down"}`}>
      <polyline points={points} fill="none" strokeWidth="1.5" strokeLinejoin="round" stroke={up ? "var(--success)" : "var(--danger)"} />
    </svg>
  );
}

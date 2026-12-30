// A small symmetric mark drawn from the skill's name, so every skill has its own.
export function sigilCells(name: string): [number, number][] {
  let seed = 2166136261;
  for (const char of name) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
  const next = () => {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0;
    return seed / 4294967296;
  };
  const cells: [number, number][] = [];
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 4; x++) {
      if (next() < (x === 3 ? 0.62 : 0.46)) {
        cells.push([x, y]);
        if (x < 3) cells.push([6 - x, y]);
      }
    }
  }
  return cells;
}

export function Sigil({ name, className = '' }: { name: string; className?: string }) {
  return (
    <svg className={`sigil ${className}`} viewBox="0 0 7 7" aria-hidden="true" shapeRendering="crispEdges">
      {sigilCells(name).map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" style={{ animationDelay: `${(Math.abs(x - 3) + y) * 28}ms` }} />
      ))}
    </svg>
  );
}

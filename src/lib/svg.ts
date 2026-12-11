export function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const points: string[] = [];
  for (let index = 0; index < 10; index += 1) {
    const angle = ((-90 + index * 36) * Math.PI) / 180;
    const radius = index % 2 === 0 ? outer : inner;
    const x = (cx + radius * Math.cos(angle)).toFixed(1);
    const y = (cy + radius * Math.sin(angle)).toFixed(1);
    points.push(`${x} ${y}`);
  }
  return `M${points.join(" L")} Z`;
}

let clipCount = 0;

export function nextClipId(art: string): string {
  clipCount += 1;
  return `clip-${art}-${clipCount}`;
}

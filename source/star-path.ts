const POINT_COUNT = 10;
const START_ANGLE_IN_DEGREES = -90;
const STEP_ANGLE_IN_DEGREES = 36;
const STRAIGHT_ANGLE_IN_DEGREES = 180;

export function starPath(
  centerX: number,
  centerY: number,
  outerRadius: number,
  innerRadius: number,
): string {
  const points: string[] = [];
  const radii = [outerRadius, innerRadius] as const;
  for (let index = 0; index < POINT_COUNT; index += 1) {
    const angle =
      ((START_ANGLE_IN_DEGREES + index * STEP_ANGLE_IN_DEGREES) * Math.PI) /
      STRAIGHT_ANGLE_IN_DEGREES;
    const radius = radii[index % radii.length] ?? outerRadius;
    const pointX = (centerX + radius * Math.cos(angle)).toFixed(1);
    const pointY = (centerY + radius * Math.sin(angle)).toFixed(1);
    points.push(`${pointX} ${pointY}`);
  }
  return `M${points.join(" L")} Z`;
}

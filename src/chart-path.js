export function smoothPath(points) {
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === points.length - 1) return slopes[i - 1];
    const before = slopes[i - 1];
    const after = slopes[i];
    return before * after <= 0 ? 0 : (before + after) / 2;
  });

  // Bound the tangents so each curve stays within the two values it joins.
  for (const [i, slope] of slopes.entries()) {
    if (!slope) {
      tangents[i] = tangents[i + 1] = 0;
      continue;
    }
    const length = Math.hypot(tangents[i] / slope, tangents[i + 1] / slope);
    if (length > 3) {
      tangents[i] *= 3 / length;
      tangents[i + 1] *= 3 / length;
    }
  }

  return points
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [fromX, fromY] = points[i - 1];
      const step = (x - fromX) / 3;
      return `C${fromX + step} ${fromY + step * tangents[i - 1]} ${x - step} ${y - step * tangents[i]} ${x} ${y}`;
    })
    .join(' ');
}

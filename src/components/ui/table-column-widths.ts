export function fitColumnWidths(
  widths: number[],
  minimums: number[],
  containerWidth: number,
  activeIndex = -1,
  fillColumnIndex = widths.length - 1,
) {
  const result = widths.map((width, index) => Math.max(minimums[index], width));
  const remaining = containerWidth - result.reduce((sum, width) => sum + width, 0);
  if (remaining > 0 && result.length) {
    // Fill unused space with another column so dragging a column narrower still works.
    const filler =
      activeIndex === fillColumnIndex && result.length > 1
        ? fillColumnIndex === result.length - 1
          ? 0
          : result.length - 1
        : fillColumnIndex;
    result[filler] += remaining;
  }
  return result;
}

export const snapToGrid = (val: number, step: number) => {
  const snapped = Math.round(val / step) * step;
  return parseFloat(snapped.toFixed(5));
};

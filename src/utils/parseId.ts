export const parseId = (value: unknown): number | null => {
  const str = String(value);
  if (!/^\d+$/.test(str)) {
    return null;
  }
  const num = Number(str);
  return num > 0 ? num : null;
};
export function parseCorsOrigin(
  raw: string,
): boolean | string | (string | RegExp)[] {
  const v = raw.trim();
  if (v === '' || v === '*') {
    return true;
  }
  const items = v
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (items.length === 0) {
    return true;
  }
  if (items.length === 1) {
    return items[0];
  }
  return items;
}

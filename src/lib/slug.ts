export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function makeUniqueSlug(base: string) {
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}

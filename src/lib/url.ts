const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix a root-relative path with the configured base path (needed for GitHub project pages). */
export function withBase(path: string): string {
  if (/^[a-z]+:/i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}` || '/';
}

export function typePath(typeSlug: string): string {
  return withBase(`/${typeSlug}/`);
}

export function artworkPath(artwork: { slug: string; type: { slug: string } }): string {
  return withBase(`/${artwork.type.slug}/${artwork.slug}/`);
}

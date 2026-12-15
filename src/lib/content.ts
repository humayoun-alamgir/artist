import { fetchSanityContent } from './sanity';
import { sampleContent } from './sample';
import type { Artwork, SiteContent } from './types';

let cache: Promise<SiteContent> | undefined;

/**
 * All site content, fetched once per build.
 * Without PUBLIC_SANITY_PROJECT_ID the site builds from bundled sample content.
 * With it, Sanity errors fail the build, so a broken fetch never deploys an empty site.
 */
export function getContent(): Promise<SiteContent> {
  if (!cache) {
    cache = import.meta.env.PUBLIC_SANITY_PROJECT_ID
      ? fetchSanityContent()
      : Promise.resolve(sampleContent);
  }
  return cache;
}

export function pickHero(content: SiteContent): Artwork | undefined {
  const { artworks, settings } = content;
  return (
    artworks.find((a) => a.slug === settings.heroSlug) ??
    artworks.find((a) => a.featured) ??
    artworks[0]
  );
}

export function artworksOfType(content: SiteContent, typeId: string): Artwork[] {
  return content.artworks.filter((a) => a.type.id === typeId);
}

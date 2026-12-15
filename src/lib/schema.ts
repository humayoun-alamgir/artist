import type { ArtType, Artwork, SiteSettings } from './types';
import { artworkPath, typePath, withBase } from './url';

function artistId(site: URL): string {
  return new URL(withBase('/#artist'), site).href;
}

/** schema.org Person for the artist. */
export function personSchema(settings: SiteSettings, site: URL): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': artistId(site),
    name: settings.artistName,
    jobTitle: settings.tagline || 'Artist',
    url: new URL(withBase('/'), site).href,
    ...(settings.bioText && { description: settings.bioText }),
    ...(settings.portrait && { image: new URL(settings.portrait.src, site).href }),
    ...(settings.socials.length > 0 && { sameAs: settings.socials.map((s) => s.url) }),
  };
}

/** schema.org VisualArtwork for a single piece. */
export function artworkSchema(artwork: Artwork, settings: SiteSettings, site: URL): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'VisualArtwork',
    name: artwork.title,
    url: new URL(artworkPath(artwork), site).href,
    image: new URL(artwork.image.src, site).href,
    artform: artwork.type.title,
    creator: { '@type': 'Person', '@id': artistId(site), name: settings.artistName },
    ...(artwork.year && { dateCreated: String(artwork.year) }),
    ...(artwork.descriptionText && { description: artwork.descriptionText }),
  };
}

/** schema.org CollectionPage listing the works of one art type. */
export function collectionSchema(type: ArtType, artworks: Artwork[], site: URL): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: type.title,
    url: new URL(typePath(type.slug), site).href,
    ...(type.description && { description: type.description }),
    author: { '@id': artistId(site) },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: artworks.map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: new URL(artworkPath(a), site).href,
        name: a.title,
      })),
    },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[], site: URL): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: new URL(item.path, site).href,
    })),
  };
}

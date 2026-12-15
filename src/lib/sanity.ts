import { sanityClient } from 'sanity:client';
import { createImageUrlBuilder } from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url';
import { toHTML } from '@portabletext/to-html';
import { toPlainText } from '@portabletext/toolkit';
import type { PortableTextBlock } from '@portabletext/types';
import type { ArtType, Artwork, ResponsiveImage, SiteContent, SiteSettings } from './types';

const builder = createImageUrlBuilder(sanityClient);
const SRCSET_WIDTHS = [480, 800, 1200, 1600, 2000] as const;

interface RawImage {
  asset: { _ref?: string; _id?: string; metadata?: { dimensions?: { width: number; height: number } } } | null;
  crop?: { top: number; bottom: number; left: number; right: number } | null;
  hotspot?: { x: number; y: number; height: number; width: number } | null;
}

interface RawArtType {
  _id: string;
  title: string | null;
  slug: string | null;
  description: string | null;
}

interface RawArtwork {
  _id: string;
  title: string | null;
  slug: string | null;
  typeId: string | null;
  image: RawImage | null;
  alt: string | null;
  year: number | null;
  featured: boolean | null;
  description: PortableTextBlock[] | null;
}

interface RawSettings {
  artistName: string | null;
  tagline: string | null;
  seoDescription: string | null;
  heroSlug: string | null;
  portrait: RawImage | null;
  bio: PortableTextBlock[] | null;
  email: string | null;
  location: string | null;
  socials: { label: string | null; url: string | null }[] | null;
}

const IMAGE_PROJECTION = `{ crop, hotspot, asset->{ _id, metadata { dimensions { width, height } } } }`;

const QUERY = `{
  "types": *[_type == "artType" && defined(slug.current)]
    | order(coalesce(order, 9999) asc, title asc) { _id, title, "slug": slug.current, description },
  "artworks": *[_type == "artwork" && defined(slug.current) && defined(image.asset)]
    | order(coalesce(order, 9999) asc, year desc, _createdAt desc) {
      _id, title, "slug": slug.current, "typeId": type._ref, "image": image${IMAGE_PROJECTION},
      alt, year, featured, description
    },
  "settings": *[_type == "siteSettings" && _id == "siteSettings"][0] {
    artistName, tagline, seoDescription, "heroSlug": heroArtwork->slug.current,
    "portrait": portrait${IMAGE_PROJECTION}, bio, email, location, socials[]{ label, url }
  }
}`;

function toResponsiveImage(raw: RawImage): ResponsiveImage | undefined {
  const dims = raw.asset?.metadata?.dimensions;
  if (!raw.asset || !dims) return undefined;
  const source = raw as SanityImageSource;
  const crop = raw.crop ?? { top: 0, bottom: 0, left: 0, right: 0 };
  const width = Math.round(dims.width * (1 - crop.left - crop.right));
  const height = Math.round(dims.height * (1 - crop.top - crop.bottom));
  const widths = SRCSET_WIDTHS.filter((w) => w < width);
  const candidates = [...widths, Math.min(width, 2400)];
  const url = (w: number) => builder.image(source).width(w).fit('max').auto('format').quality(85).url();
  return {
    src: url(Math.min(width, 1200)),
    srcset: candidates.map((w) => `${url(w)} ${w}w`).join(', '),
    width,
    height,
    fullSrc: builder.image(source).width(Math.min(width, 3200)).fit('max').auto('format').quality(90).url(),
    ogSrc: builder.image(source).width(1200).height(630).fit('crop').auto('format').url(),
  };
}

function normalizeType(raw: RawArtType): ArtType | undefined {
  if (!raw.slug || !raw.title) return undefined;
  return { id: raw._id, slug: raw.slug, title: raw.title, description: raw.description?.trim() ?? '' };
}

function normalizeArtwork(raw: RawArtwork, typesById: Map<string, ArtType>): Artwork | undefined {
  const type = raw.typeId ? typesById.get(raw.typeId) : undefined;
  if (!raw.slug || !raw.title || !raw.image || !type) return undefined;
  const image = toResponsiveImage(raw.image);
  if (!image) return undefined;
  const description = raw.description ?? [];
  return {
    id: raw._id,
    slug: raw.slug,
    title: raw.title,
    type,
    image,
    alt: raw.alt?.trim() || raw.title,
    year: raw.year ?? undefined,
    featured: raw.featured ?? false,
    descriptionHtml: toHTML(description),
    descriptionText: toPlainText(description),
  };
}

function normalizeSettings(raw: RawSettings | null, fallback: SiteSettings): SiteSettings {
  if (!raw) return fallback;
  const bio = raw.bio ?? [];
  return {
    artistName: raw.artistName?.trim() || fallback.artistName,
    tagline: raw.tagline ?? '',
    seoDescription: raw.seoDescription ?? '',
    heroSlug: raw.heroSlug ?? undefined,
    portrait: raw.portrait ? toResponsiveImage(raw.portrait) : undefined,
    bioHtml: toHTML(bio),
    bioText: toPlainText(bio),
    email: raw.email ?? undefined,
    location: raw.location ?? undefined,
    socials: (raw.socials ?? []).flatMap((s) => (s.label && s.url ? [{ label: s.label, url: s.url }] : [])),
  };
}

/** Used until the artist fills in "Site settings" in the Studio. */
const EMPTY_SETTINGS: SiteSettings = {
  artistName: 'Portfolio',
  tagline: '',
  seoDescription: '',
  heroSlug: undefined,
  portrait: undefined,
  bioHtml: '',
  bioText: '',
  email: undefined,
  location: undefined,
  socials: [],
};

export async function fetchSanityContent(): Promise<SiteContent> {
  const result = await sanityClient.fetch<{
    types: RawArtType[];
    artworks: RawArtwork[];
    settings: RawSettings | null;
  }>(QUERY, {}, { perspective: 'published' });

  const allTypes = result.types.flatMap((t) => normalizeType(t) ?? []);
  const typesById = new Map(allTypes.map((t) => [t.id, t]));
  const artworks = result.artworks.flatMap((a) => normalizeArtwork(a, typesById) ?? []);
  const usedTypeIds = new Set(artworks.map((a) => a.type.id));

  return {
    settings: normalizeSettings(result.settings, EMPTY_SETTINGS),
    types: allTypes.filter((t) => usedTypeIds.has(t.id)),
    artworks,
    isSample: false,
  };
}

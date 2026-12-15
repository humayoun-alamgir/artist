/** Image ready to render: works for both Sanity CDN and local placeholder images. */
export interface ResponsiveImage {
  src: string;
  /** Empty when the source is a single vector file. */
  srcset: string;
  width: number;
  height: number;
  /** Largest version, used by the zoom view. */
  fullSrc: string;
  /** 1200×630 crop for Open Graph / social sharing. */
  ogSrc: string;
}

export interface ArtType {
  id: string;
  slug: string;
  title: string;
  description: string;
}

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  type: ArtType;
  image: ResponsiveImage;
  alt: string;
  year: number | undefined;
  featured: boolean;
  descriptionHtml: string;
  descriptionText: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteSettings {
  artistName: string;
  tagline: string;
  seoDescription: string;
  heroSlug: string | undefined;
  portrait: ResponsiveImage | undefined;
  bioHtml: string;
  bioText: string;
  email: string | undefined;
  location: string | undefined;
  socials: SocialLink[];
}

export interface SiteContent {
  settings: SiteSettings;
  /** Only types that have at least one artwork, in menu order. */
  types: ArtType[];
  artworks: Artwork[];
  /** True when built from sample content because no Sanity project is configured. */
  isSample: boolean;
}

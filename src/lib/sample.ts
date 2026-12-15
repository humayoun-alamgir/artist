import type { ArtType, Artwork, ResponsiveImage, SiteContent } from './types';
import { withBase } from './url';

function svgImage(name: string, width: number, height: number): ResponsiveImage {
  const src = withBase(`/placeholders/${name}.svg`);
  return { src, srcset: '', width, height, fullSrc: src, ogSrc: src };
}

function paragraph(text: string): { html: string; text: string } {
  return { html: `<p>${text}</p>`, text };
}

const scratchboard: ArtType = {
  id: 'sample-scratchboard',
  slug: 'scratchboard',
  title: 'Scratchboard',
  description:
    'White lines scratched by hand out of a black ink surface. Every highlight is carved with a blade, one stroke at a time.',
};

const penAndInk: ArtType = {
  id: 'sample-pen-and-ink',
  slug: 'pen-and-ink',
  title: 'Pen & Ink',
  description: 'Hatching and cross-hatching in black ink on paper, building tone line by line.',
};

type SampleArtwork = Omit<Artwork, 'id' | 'descriptionHtml' | 'descriptionText'> & { description: string };

const sampleArtworks: SampleArtwork[] = [
  {
    slug: 'night-moon',
    title: 'Night Moon',
    type: scratchboard,
    image: svgImage('night-moon', 1200, 1500),
    alt: 'Scratchboard moon built from thousands of fine white strokes over dark rippling water',
    year: 2026,
    featured: true,
    description: 'Every crater on this moon is made of short directional strokes, scratched more densely on the shadow side.',
  },
  {
    slug: 'drifting-feather',
    title: 'Drifting Feather',
    type: scratchboard,
    image: svgImage('drifting-feather', 1200, 1500),
    alt: 'Scratchboard study of a single curved feather with hundreds of fine barbs',
    year: 2025,
    featured: true,
    description: 'A study in rhythm. Each barb is a single confident stroke.',
  },
  {
    slug: 'nautilus',
    title: 'Nautilus',
    type: scratchboard,
    image: svgImage('nautilus', 1200, 1200),
    alt: 'Scratchboard spiral of a nautilus shell with radiating chamber lines',
    year: 2024,
    featured: true,
    description: 'The golden spiral, scratched freehand from the centre outward.',
  },
  {
    slug: 'hatched-hills',
    title: 'Hatched Hills',
    type: penAndInk,
    image: svgImage('hatched-hills', 1500, 1100),
    alt: 'Pen and ink landscape of five layered hill ridges shaded with diagonal hatching',
    year: 2026,
    featured: true,
    description: 'Five ridgelines, each one hatched a little more lightly than the last to push it into the distance.',
  },
  {
    slug: 'crosshatch-orb',
    title: 'Crosshatch Orb',
    type: penAndInk,
    image: svgImage('crosshatch-orb', 1200, 1200),
    alt: 'Pen and ink sphere shaded with three layers of cross-hatching',
    year: 2025,
    featured: true,
    description: 'Three passes of hatching at different angles turn a flat circle into a sphere.',
  },
  {
    slug: 'tidal-lines',
    title: 'Tidal Lines',
    type: penAndInk,
    image: svgImage('tidal-lines', 1600, 1100),
    alt: 'Layered flowing wave lines drawn in ink',
    year: 2024,
    featured: false,
    description: 'Ninety continuous lines, each following the swell of the one beneath it.',
  },
];

const artworks: Artwork[] = sampleArtworks.map(({ description, ...rest }) => {
  const { html, text } = paragraph(description);
  return { ...rest, id: `sample-${rest.slug}`, descriptionHtml: html, descriptionText: text };
});

const bio = paragraph(
  'I work in scratchboard and pen & ink, building images entirely from lines: scratched out of black ink, or drawn onto white paper.',
);

export const sampleContent: SiteContent = {
  isSample: true,
  types: [scratchboard, penAndInk],
  artworks,
  settings: {
    artistName: 'Artist Name',
    tagline: 'Scratchboard & ink artist',
    seoDescription:
      'Portfolio of original scratchboard and pen & ink artwork: nocturnes, natural studies and landscapes, built line by line by hand.',
    heroSlug: 'night-moon',
    portrait: undefined,
    bioHtml: bio.html,
    bioText: bio.text,
    email: 'hello@example.com',
    location: undefined,
    socials: [{ label: 'Instagram', url: 'https://instagram.com/' }],
  },
};

import { defineField, defineType } from 'sanity';

/** Top-level site paths an art type's web address must not collide with. */
const RESERVED_SLUGS = new Set(['about', 'contact', 'admin', 'gallery', 'placeholders', 'robots.txt', '404', '_astro']);

export const artType = defineType({
  name: 'artType',
  title: 'Art type',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Name',
      description: 'E.g. "Scratchboard" or "Pen & Ink". Shown in the menu and as the page heading.',
      type: 'string',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      description: 'Click "Generate" to create it from the name.',
      type: 'slug',
      options: { source: 'title', maxLength: 48 },
      validation: (rule) =>
        rule.required().custom((value) =>
          value?.current && RESERVED_SLUGS.has(value.current)
            ? `"${value.current}" is used by another page. Please choose a different address.`
            : true,
        ),
    }),
    defineField({
      name: 'description',
      title: 'Introduction',
      description: 'A sentence or two shown at the top of this type’s gallery page (also used by Google).',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'order',
      title: 'Menu order',
      description: 'Lower numbers appear first.',
      type: 'number',
    }),
  ],
  orderings: [{ title: 'Menu order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
});

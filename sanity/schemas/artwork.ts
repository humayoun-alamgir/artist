import { defineArrayMember, defineField, defineType } from 'sanity';

export const artwork = defineType({
  name: 'artwork',
  title: 'Artwork',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      description: 'Click "Generate" to create it from the title.',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'type',
      title: 'Art type',
      type: 'reference',
      to: [{ type: 'artType' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Image',
      description: 'Upload a high-quality photo or scan. Use the crop tool to set the focus point for thumbnails.',
      type: 'image',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'alt',
      title: 'Image description (not shown)',
      description:
        'Describe what the artwork shows, for people using screen readers and for Google. E.g. "Scratchboard portrait of a snow leopard looking over its shoulder".',
      type: 'string',
      validation: (rule) => rule.required().min(10).max(200),
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      validation: (rule) => rule.integer().min(1900).max(2100),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'array',
      of: [defineArrayMember({ type: 'block', styles: [{ title: 'Normal', value: 'normal' }] })],
    }),
    defineField({
      name: 'featured',
      title: 'Show on home page',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Sort order',
      description: 'Lower numbers appear first. Leave empty to sort by year (newest first).',
      type: 'number',
    }),
  ],
  orderings: [
    { title: 'Sort order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] },
    { title: 'Year, newest', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', year: 'year', type: 'type.title', media: 'image' },
    prepare: ({ title, year, type, media }) => ({
      title: typeof title === 'string' ? title : 'Untitled',
      subtitle: [type, year].filter(Boolean).join(' · '),
      media,
    }),
  },
});

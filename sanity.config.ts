import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes, SITE_SETTINGS_ID } from './sanity/schemas';

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'placeholder';
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';

export default defineConfig({
  name: 'portfolio',
  title: 'Portfolio',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Site settings')
              .id(SITE_SETTINGS_ID)
              .child(S.document().schemaType('siteSettings').documentId(SITE_SETTINGS_ID)),
            S.divider(),
            S.documentTypeListItem('artType').title('Art types'),
            S.documentTypeListItem('artwork').title('Artworks'),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
    // Keep "Site settings" a single document: hide it from the "create new" menu.
    templates: (templates) => templates.filter(({ schemaType }) => schemaType !== 'siteSettings'),
  },
  document: {
    actions: (actions, { schemaType }) =>
      schemaType === 'siteSettings'
        ? actions.filter(({ action }) => action !== 'duplicate' && action !== 'delete')
        : actions,
  },
});

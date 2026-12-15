import { artType } from './artType';
import { artwork } from './artwork';
import { siteSettings } from './siteSettings';

export const schemaTypes = [artType, artwork, siteSettings];

/** Document id of the single siteSettings document. */
export const SITE_SETTINGS_ID = 'siteSettings';

import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://kkthrrn.space',
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/review') })],
  output: 'static',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
});
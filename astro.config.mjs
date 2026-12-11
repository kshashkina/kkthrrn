import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://kkthrrn.space',
  integrations: [react()],
  output: 'static',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
});

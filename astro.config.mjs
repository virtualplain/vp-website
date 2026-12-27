import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site: 'https://virtualplain.cc',
  trailingSlash: 'always',
  integrations: [sitemap()],
});

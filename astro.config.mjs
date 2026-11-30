// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { rehypeParticlex } from './src/lib/rehype.mjs';

export default defineConfig({
  site: 'https://jackieblog.vercel.app',
  integrations: [sitemap()],
  markdown: {
    syntaxHighlight: false, // highlighted at build time by rehypeParticlex, in the theme's markup
    // smartypants off: posts were converted from already-rendered HTML, so the punctuation is final
    processor: unified({ rehypePlugins: [rehypeParticlex], smartypants: false }),
  },
});

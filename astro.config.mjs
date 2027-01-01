import { defineConfig } from 'astro/config'
import { unified } from '@astrojs/markdown-remark'
import { figures } from './src/lib/figures.mjs'

const origin = process.env.SITE_URL || 'https://rovonnrussell.com'
if (!['https://rovonnrussell.com', 'https://impact-story-architect.lovable.app'].includes(origin)) {
  throw new Error('Use a verified production SITE_URL with no trailing slash. See DEPLOYMENT.md.')
}
export default defineConfig({
  site: origin,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  server: { port: 8080 },
  markdown: { processor: unified({ smartypants: false, rehypePlugins: [figures] }) },
  vite: { envDir: false }
})

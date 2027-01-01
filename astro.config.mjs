import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import cfg from './src/site.config.ts'

export default defineConfig({
  site: cfg.site, base: cfg.base,
  integrations: [starlight({
    title: 'Savaru IV',
    components: { LanguageSelect: './src/Language.astro' },
    locales: { root: { label: '繁體中文', lang: 'zh-TW' } },
    editLink: { baseUrl: cfg.edit },
    customCss: ['./src/styles/theme.css'],
    logo: { src: './public/brand/logo.png', replacesTitle: true },
    favicon: '/brand/icon.png',
    credits: false,
    head: [
      { tag: 'meta', attrs: { property: 'og:image', content: cfg.site+cfg.base+'/brand/dusk.webp' } },
      { tag: 'link', attrs: { rel: 'stylesheet', href: cfg.font } },
    ],
    sidebar: [
      { label: '首頁資訊', items: ['news','server','gear','showcase',{ label: '下載啟動器', link: cfg.launcherUrl },'forum'] },
      { label: '維基', items: [
        'wiki/start', 'wiki/attributes',
        { label: '職業', collapsed: true, items: [{ autogenerate: { directory: 'wiki/classes' } }] },
        { label: '詞綴學', collapsed: true, items: [{ autogenerate: { directory: 'wiki/affixology' } }] },
        { label: '世界學', collapsed: true, items: [{ autogenerate: { directory: 'wiki/world' } }] },
        'wiki/dungeons', 'wiki/growth', 'wiki/faq',
      ] },
    ],
  })],
})


import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import cfg from './src/site.config.ts'

export default defineConfig({
  site: cfg.site, base: cfg.base,
  integrations: [starlight({
    title: 'Savaru IV',
    locales: { root: { label: '繁體中文', lang: 'zh-TW' } },
    editLink: { baseUrl: cfg.edit },
    customCss: ['./src/styles/theme.css'],
    credits: false,
    head: [
      { tag: 'script', content: "try { if (localStorage.getItem('starlight-theme') === null) { localStorage.setItem('starlight-theme','dark'); document.documentElement.dataset.theme='dark' } } catch {}" },
      { tag: 'link', attrs: { rel: 'stylesheet', href: cfg.font } },
    ],
    sidebar: [
      { label: '首頁資訊', items: ['news','server','download','forum'] },
      { label: '維基', items: ['start','classes','affixes','dungeons','world','growth','faq'].map(id => 'wiki/' + id) },
    ],
  })],
})


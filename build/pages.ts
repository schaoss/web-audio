import type { Plugin } from 'vite'
import { articleUrl, demos, pageInfo, site, type Demo } from '../src/lib/demos'

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;')

// Audio nodes need a browser. Publish useful static text and links until the interactive view mounts.
function render(template: string, base: string, demo?: Demo) {
  const info = pageInfo(demo)
  const head = [
    '<title>' + escape(info.title) + '</title>',
    '<meta name="description" content="' + escape(info.description) + '">',
    '<link rel="canonical" href="' + info.url + '">',
    ...Object.entries({ ...info, type: 'website', locale: 'zh_TW', site_name: 'JavaScript 音樂漫遊' })
      .map(([key, value]) => '<meta property="og:' + key + '" content="' + escape(value) + '">'),
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('\n    ')
  const list = demos.map(d => '<li><a href="' + base + d.path.slice(1) + '">' +
    escape(d.title + ' · ' + d.label) + '</a></li>').join('')
  const articles = demo?.days.map(day => '<a href="' + articleUrl(day) + '">' + String(day).padStart(2, '0') + '</a>').join(' · ')
  const body = '<main class="overview"><h1>' + escape(demo?.title ?? 'Web Audio') + '</h1>' +
    '<p>' + escape(info.description) + '</p>' +
    (articles ? '<p>鐵人賽教學　' + articles + '</p><a href="' + base + '">回首頁</a>' : '') +
    '<nav aria-label="範例目錄"><ul>' + list + '</ul></nav></main>'
  return template.replace(/<title>[\s\S]*?<meta name="description"[^>]*>/, head)
    .replace('<div id="app"></div>', '<div id="app">' + body + '</div>')
}

export function pages(): Plugin {
  let base: string
  return {
    name: 'web-audio-pages',
    apply: 'build',
    enforce: 'post',
    configResolved(config) { base = config.base },
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset' || typeof index.source !== 'string') {
        this.error('Missing HTML template for Web Audio pages')
      }
      const template = index.source
      index.source = render(template, base)
      for (const demo of demos) {
        this.emitFile({ type: 'asset', fileName: demo.path.slice(1) + 'index.html', source: render(template, base, demo) })
      }
      if (base === '/') {
        const urls = ['/', ...demos.map(d => d.path)]
          .map(path => '  <url><loc>' + site + path + '</loc></url>').join('\n')
        this.emitFile({
          type: 'asset', fileName: 'sitemap.xml',
          source: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n',
        })
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nAllow: /\nSitemap: ' + site + '/sitemap.xml\n' })
      }
    },
  }
}

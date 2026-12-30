import type { Router } from 'vue-router'

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void
  }
}

export function installAnalytics(router: Router, id: string | undefined) {
  if (!id || !/^G-[A-Z0-9]+$/.test(id) || location.hostname !== 'webaudio.garyc.fyi') return

  window.gtag('js', new Date())
  window.gtag('config', id, { send_page_view: false })
  const tag = document.createElement('script')
  tag.async = true
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
  document.head.appendChild(tag)

  // Give each hash route a distinct report path without forwarding query strings.
  router.afterEach((to, from, failure) => {
    if (failure || !to.name || (from.name && to.path === from.path)) return
    window.gtag('event', 'page_view', {
      page_title: to.name === 'index' ? document.title : String(to.name) + ' | Web Audio',
      page_location: location.origin + to.path,
    })
  })
}

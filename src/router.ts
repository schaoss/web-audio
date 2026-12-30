import { createRouter, createWebHistory } from 'vue-router'
import { demos, pageInfo, type Demo } from './lib/demos'
import { legacyRoute } from './lib/routing'

const views = {
  WebAudioApi: () => import('./views/WebAudioApi.vue'),
  GuitarTuner: () => import('./views/GuitarTuner.vue'),
  StereoPannerNode: () => import('./views/StereoPannerNode.vue'),
  PannerNode: () => import('./views/PannerNode.vue'),
  Source: () => import('./views/Source.vue'),
  Analyser: () => import('./views/Analyser.vue'),
  'GuitarTuner2.0': () => import('./views/GuitarTuner_2.vue'),
  VoiceChanger: () => import('./views/VoiceChanger.vue'),
  Tone: () => import('./views/Tone.vue'),
  Sequencer: () => import('./views/Sequencer.vue'),
  WaveSurfer: () => import('./views/WaveSurfer.vue'),
} satisfies Record<Demo['name'], () => Promise<unknown>>

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { name: 'index', path: '/', component: () => import('./views/Index.vue') },
    ...demos.map(({ path, name }) => ({ path, name, component: views[name] })),
    { path: '/:unknown(.*)*', redirect: '/' },
  ],
})

router.beforeEach(to => {
  // Vue decodes to.hash, but legacy links can contain escaped '&' or '#' inside values.
  if (to.hash.startsWith('#/')) return legacyRoute(to.fullPath.slice(to.fullPath.indexOf('#')), to.query)
})

router.afterEach((to, from, failure) => {
  if (failure || to.name === from.name) return
  const info = pageInfo(demos.find(d => d.name === to.name))
  document.title = info.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', info.description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', info.url)
  for (const [key, value] of Object.entries(info)) {
    document.querySelector('meta[property="og:' + key + '"]')?.setAttribute('content', value)
  }
})

export default router

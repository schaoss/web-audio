import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import pinia from './store'
import { installAnalytics } from './lib/analytics'
import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
import './styles.scss'

if (import.meta.env.PROD) installAnalytics(router, import.meta.env.VITE_GA_MEASUREMENT_ID)

const app = createApp(App)
  .use(pinia)
  .use(router)

void router.isReady().then(() => { app.mount('#app') })

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import pinia from './store'
import { installAnalytics } from './lib/analytics'
import '@unocss/reset/tailwind.css'
import '@fortawesome/fontawesome-free/css/fontawesome.css'
import '@fortawesome/fontawesome-free/css/solid.css'
import '@fortawesome/fontawesome-free/css/brands.css'
import 'virtual:uno.css'
import './styles.scss'

if (import.meta.env.PROD) installAnalytics(router, import.meta.env.VITE_GA_MEASUREMENT_ID)

createApp(App)
  .use(pinia)
  .use(router)
  .mount('#app')

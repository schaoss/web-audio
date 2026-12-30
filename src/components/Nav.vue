<template>
  <nav
    aria-label="範例目錄"
    class="h-full flex flex-col bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800"
  >
    <header class="p-6 border-b border-slate-200 dark:border-slate-700">
      <strong class="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Web Audio</strong>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
        JavaScript 音樂漫遊
      </p>
    </header>
    <div class="entries flex-1 overflow-y-auto py-4">
      <router-link
        to="/"
        class="nav-link"
      >
        <Icon name="home" /> Main
      </router-link>
      <template
        v-for="demo in demos"
        :key="demo.name"
      >
        <div
          v-if="demo.name === 'WebAudioApi' || demo.name === 'Tone'"
          class="px-4 py-2 mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider"
        >
          {{ demo.name === 'Tone' ? 'Libraries' : 'Web Audio API' }}
        </div>
        <router-link
          :to="$route.name === demo.name ? $route.fullPath : demo.path"
          class="nav-link"
        >
          <Icon :name="demo.icon" /> {{ demo.label }}
        </router-link>
        <DemoGuide v-if="demo.name === 'Sequencer' && $route.name === 'Sequencer'" />
      </template>
    </div>
    <footer class="p-4 border-t border-slate-200 dark:border-slate-700 text-center flex items-center justify-center gap-3">
      <button
        class="flex-1 px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
        aria-label="Toggle dark mode"
        @click="toggleDark()"
      >
        <Icon :name="isDark ? 'sun' : 'moon'" />
        <span>{{ isDark ? 'Light' : 'Dark' }}</span>
      </button>
      <a
        href="https://github.com/schaoss/web-audio"
        target="_blank"
        rel="noopener noreferrer"
        class="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
        aria-label="View on GitHub"
      >
        <Icon name="github" />
      </a>
    </footer>
  </nav>
</template>

<script setup lang="ts">
import { useTheme } from '@/composables/useTheme'
import { demos } from '@/lib/demos'
import Icon from './Icon.vue'
import DemoGuide from './DemoGuide.vue'

const { isDark, toggleDark } = useTheme()
</script>

<style scoped>
.entries .nav-link {
  display: flex;
  gap: 12px;
  align-items: center;
}
.nav-link .icon { opacity: .72; }
.nav-link[aria-current="page"] {
  color: #0d6962;
  background-color: #ddf3ef;
  border-left-color: #0f8077;
  font-weight: 650;
}
html.dark .nav-link[aria-current="page"] {
  color: #99e6d9;
  background-color: #16383e;
  border-left-color: #67c5b7;
}
.entries .guide {
  text-align: left;
  margin: 6px 16px;
  font-size: 13px;
}
@media (max-height: 540px) {
  nav {
    display: block;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  header { padding: 10px 16px; }
  header p { display: none; }
  .entries { padding: 0; overflow-y: visible; }
  .entries > div { margin-top: 4px; }
  footer { padding: 8px 12px; }
}
</style>

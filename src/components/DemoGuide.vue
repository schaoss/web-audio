<template>
  <section
    v-if="demo"
    class="guide"
    aria-label="操作與教學"
  >
    <p>{{ demo.description }}</p>
    <div class="read">
      <Icon name="book" />
      <span>鐵人賽</span>
      <a
        v-for="day in demo.days"
        :key="day"
        :href="articleUrl(day)"
        :aria-label="demo.title + '，鐵人賽 ' + String(day).padStart(2, '0') + '（另開分頁）'"
        target="_blank"
        rel="noopener noreferrer"
      >{{ String(day).padStart(2, '0') }}</a>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { articleUrl, demos } from '@/lib/demos'
import Icon from './Icon.vue'

const route = useRoute()
const demo = computed(() => demos.find(d => d.name === route.name))
</script>

<style scoped>
.guide {
  font-size: 14px;
  margin: -12px auto 12px;
  text-align: center;
  line-height: 1.6;
  color: #425469;
  text-wrap: pretty;
}
html.dark .guide { color: #cbd5e1; }
.read {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 3px;
  color: #536880;
  font-size: 13px;
}
html.dark .read { color: #a5b7c8; }
a {
  display: inline-grid;
  place-items: center;
  min-width: 34px;
  min-height: 34px;
  font-variant-numeric: tabular-nums;
  color: #0f7069;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}
html.dark a { color: #90e1d0; }
a:hover { background: #6dada524; border-radius: 6px; }
</style>

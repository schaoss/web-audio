<template>
  <span
    ref="anchor"
    class="play-anchor"
  >
    <button
      class="btn"
      :class="{ floating }"
      :aria-label="floating && microphone ? '收音中 · 停止' : undefined"
      :aria-pressed="active"
      :disabled="disabled"
      @click="$emit('click')"
    >
      <template v-if="floating">
        <template v-if="microphone">收音中<span class="separator"> · </span><span>停止</span></template>
        <template v-else>暫停播放</template>
      </template>
      <slot v-else>Play / Pause</slot>
    </button>
  </span>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'

const props = defineProps<{ active: boolean, microphone?: boolean, disabled?: boolean }>()
defineEmits<{ click: [] }>()
const anchor = ref<HTMLElement>()
const clipped = ref(false)
const floating = computed(() => props.active && clipped.value)

// Observe a stationary placeholder. Observing the moving button would cause a feedback loop.
useIntersectionObserver(anchor, ([entry]) => {
  clipped.value = entry.boundingClientRect.top < 0 && entry.intersectionRatio < 0.95
}, { threshold: [0, 0.95, 1] })
</script>

<style scoped>
.play-anchor {
  display: inline-block;
  min-height: 44px;
  vertical-align: middle;
}
.play-anchor:has(.floating) {
  min-width: 8rem;
}
.floating {
  position: fixed;
  z-index: 30;
  left: 66px;
  top: 14px;
  margin: 0;
  padding-inline: 14px;
  box-shadow: 0 1px 6px #0003;
  transition-property: background-color;
}
@media (orientation: landscape) and (min-width: 480px) and (max-height: 540px) {
  .play-anchor .floating {
    left: 8px;
    top: 66px;
    width: 56px;
    padding: 5px;
    font-size: 14px;
    text-wrap: balance;
  }
  .floating .separator { display: none; }
  .floating span:last-child { display: block; }
}
</style>

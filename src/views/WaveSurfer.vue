<template>
  <div id="wavesurfer">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      WaveSurfer.js
    </h1>
    <div class="text-center my-4">
      <button
        class="btn"
        :disabled="!isReady"
        :aria-pressed="isPlaying"
        @click="clickHandler"
      >
        {{ isReady ? 'Play / Pause' : error ? '無法播放' : 'Loading…' }}
      </button>
    </div>
    <p
      v-if="error"
      class="text-center"
      role="alert"
    >
      {{ error }}
    </p>
    <div
      id="waveform"
      ref="waveform"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import WaveSurfer from 'wavesurfer.js'
import audioUrl from '../static/Epic_Sax_Gay.mp3'

const waveform = ref<HTMLElement>()
let wavesurfer: WaveSurfer | undefined
const isReady = ref(false)
const isPlaying = ref(false)
const error = ref('')

async function clickHandler() {
  try {
    error.value = ''
    await wavesurfer?.playPause()
  } catch {
    error.value = '播放失敗，請再試一次。'
  }
}

onMounted(async () => {
  wavesurfer = WaveSurfer.create({
    container: waveform.value!,
    waveColor: 'violet',
    progressColor: 'purple',
  })
  wavesurfer.on('play', () => { isPlaying.value = true })
  wavesurfer.on('pause', () => { isPlaying.value = false })
  try {
    await wavesurfer.load(audioUrl)
    isReady.value = true
  } catch {
    if (wavesurfer) error.value = '無法載入音檔，請重新整理頁面。'
  }
})

onBeforeUnmount(() => {
  wavesurfer?.destroy()
  wavesurfer = undefined
})
</script>

<style scoped>
#waveform {
  margin: 40px auto;
}
</style>

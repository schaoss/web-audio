<template>
  <div id="wavesurfer">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      WaveSurfer.js
    </h1>
    <DemoGuide />
    <div class="text-center my-4">
      <PlaybackButton
        :active="isPlaying"
        :disabled="!isReady && !error"
        @click="clickHandler"
      >
        {{ isReady ? 'Play / Pause' : error ? '重新載入' : '載入中…' }}
      </PlaybackButton>
    </div>
    <div
      v-if="!isReady && !error"
      class="load-progress"
      role="status"
    >
      <progress
        aria-label="音檔下載進度"
        :value="progress || undefined"
        max="100"
      />
      {{ progress === 100 ? '正在繪製波形' : progress ? progress + '%' : '正在下載音檔' }}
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
import DemoGuide from '@/components/DemoGuide.vue'
import PlaybackButton from '@/components/PlaybackButton.vue'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import WaveSurfer from 'wavesurfer.js'
import audioUrl from '../static/Epic_Sax_Gay.mp3'

const waveform = ref<HTMLElement>()
let wavesurfer: WaveSurfer | undefined
const isReady = ref(false)
const isPlaying = ref(false)
const error = ref('')
const progress = ref(0)

async function clickHandler() {
  if (!isReady.value) return load()
  try {
    error.value = ''
    await wavesurfer?.playPause()
  } catch {
    error.value = '播放失敗，請再試一次。'
  }
}

async function load() {
  error.value = ''
  progress.value = 0
  try {
    await wavesurfer!.load(audioUrl)
    if (wavesurfer) isReady.value = true
  } catch {
    if (wavesurfer) error.value = '無法載入音檔，請檢查網路後重試。'
  }
}

onMounted(() => {
  wavesurfer = WaveSurfer.create({
    container: waveform.value!,
    waveColor: 'violet',
    progressColor: 'purple',
  })
  wavesurfer.on('play', () => { isPlaying.value = true })
  wavesurfer.on('pause', () => { isPlaying.value = false })
  wavesurfer.on('loading', percent => {
    if (Number.isFinite(percent)) progress.value = Math.min(100, percent)
  })
  void load()
})

onBeforeUnmount(() => {
  wavesurfer?.destroy()
  wavesurfer = undefined
})
</script>

<style scoped>
.load-progress {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 14px;
  accent-color: #0f8077;
}
#waveform {
  margin: 40px auto;
}
</style>

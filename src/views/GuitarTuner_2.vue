<template>
  <div id="guitar-tuner">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      Guitar Tuner 2.0
    </h1>
    <DemoGuide />
    <div class="text-center my-4">
      <PlaybackButton
        :active="isPlaying"
        microphone
        @click="clickHandler"
      >
        On / Off
      </PlaybackButton>
    </div>
    <MicStatus
      :active="isPlaying"
      :pending="pending"
      :error="error"
    />
    <div class="audio-note text-center">
      <p>{{ pitch ? pitch.frequency.toFixed(1) + ' Hz' : '–' }}</p>
      <h2 class="text-3xl font-bold">
        {{ pitch?.note ?? '–' }}
      </h2>
      <p>{{ cents }}</p>
      <AudioPlot
        ref="plot"
        color="#bf8f36"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import DemoGuide from '@/components/DemoGuide.vue'
import PlaybackButton from '@/components/PlaybackButton.vue'
import { computed, ref } from 'vue'
import { useAudioContext } from '@/composables/useAudioContext'
import { useMicPlayback } from '@/composables/useMicPlayback'
import { detectPitch } from '@/lib/pitch'
import AudioPlot from '@/components/AudioPlot.vue'
import MicStatus from '@/components/MicStatus.vue'

const { audioCtx } = useAudioContext()
const gainNode = audioCtx.createGain()
gainNode.gain.value = 0
const analyser = audioCtx.createAnalyser()
analyser.fftSize = audioCtx.sampleRate > 64000 ? 4096 : 2048
analyser.connect(gainNode)
const samples = new Float32Array(analyser.fftSize)
const plot = ref<InstanceType<typeof AudioPlot>>()
const pitch = ref<ReturnType<typeof detectPitch>>(null)
const cents = computed(() => {
  if (!pitch.value) return '–'
  const deviation = pitch.value.cents
  return (deviation > 0 ? '+' : '') + deviation + ' cents'
})

const { isPlaying, clickHandler, error, pending } = useMicPlayback(audioCtx, analyser, gainNode, () => {
  analyser.getFloatTimeDomainData(samples)
  plot.value?.draw(samples)
  pitch.value = detectPitch(samples, audioCtx.sampleRate)
})
</script>

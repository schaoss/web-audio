<template>
  <div id="analyser">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      Analyser
    </h1>
    <DemoGuide />
    <div class="text-center my-4">
      <PlaybackButton
        :active="isPlaying"
        microphone
        @click="clickHandler"
      />
      <button
        class="btn"
        :aria-pressed="isMute"
        @click="muteHandler"
      >
        {{ isMute ? 'unmute' : 'mute' }}
      </button>
    </div>
    <MicStatus
      :active="isPlaying"
      :pending="pending"
      :error="error"
      monitor
    />
    <div class="audio-note">
      <AudioPlot
        ref="plot"
        color="#3692be"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import DemoGuide from '@/components/DemoGuide.vue'
import PlaybackButton from '@/components/PlaybackButton.vue'
import { ref } from 'vue'
import { useAudioContext } from '@/composables/useAudioContext'
import { useMicPlayback } from '@/composables/useMicPlayback'
import AudioPlot from '@/components/AudioPlot.vue'
import MicStatus from '@/components/MicStatus.vue'

const { audioCtx } = useAudioContext()
const gainNode = audioCtx.createGain()
const analyser = audioCtx.createAnalyser()
analyser.fftSize = 1024
analyser.connect(gainNode)

const isMute = ref(false)
const plot = ref<InstanceType<typeof AudioPlot>>()
const fftArray = new Uint8Array(analyser.frequencyBinCount)
const { isPlaying, clickHandler, error, pending } = useMicPlayback(audioCtx, analyser, gainNode, () => {
  analyser.getByteFrequencyData(fftArray)
  plot.value?.draw(fftArray)
})

function muteHandler() {
  isMute.value = !isMute.value
  gainNode.gain.value = isMute.value ? 0 : 1
}
</script>

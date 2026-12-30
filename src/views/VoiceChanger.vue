<template>
  <div id="voice-changer">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      VoiceChanger
    </h1>
    <div class="text-center my-4">
      <button
        class="btn"
        :disabled="!processor"
        :aria-pressed="isPlaying"
        @click="clickHandler"
      >
        On / Off
      </button>
    </div>
    <p
      v-if="loadError"
      role="alert"
    >
      {{ loadError }}
    </p>
    <MicStatus
      v-else
      :active="isPlaying"
      :pending="pending"
      :error="error"
      monitor
    />
    <div id="config">
      <div class="audio-note">
        <div class="item">
          <label for="pitchRatio">頻率倍率 : <span>{{ pitchRatio }}</span></label>
          <input
            id="pitchRatio"
            v-model.number="pitchRatio"
            type="range"
            min="0.5"
            max="2"
            step="0.01"
            class="accent-primary"
          >
        </div>
        <div class="item">
          <label for="overlapRatio">重疊率 : <span>{{ overlapRatio }}</span></label>
          <input
            id="overlapRatio"
            v-model.number="overlapRatio"
            type="range"
            min="0.1"
            max="1"
            step="0.01"
            class="accent-primary"
          >
        </div>
        <AudioPlot
          ref="plot"
          color="#36bf4b"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef, onMounted, onBeforeUnmount, watch } from 'vue'
import { useAudioContext } from '@/composables/useAudioContext'
import { useMicPlayback } from '@/composables/useMicPlayback'
import AudioPlot from '@/components/AudioPlot.vue'
import MicStatus from '@/components/MicStatus.vue'
import workletUrl from '@/lib/voice.worklet.ts?worker&url'

const { audioCtx } = useAudioContext()
const input = audioCtx.createGain()
const analyser = audioCtx.createAnalyser()
const samples = new Float32Array(analyser.fftSize)
const plot = ref<InstanceType<typeof AudioPlot>>()
const pitchRatio = ref(1)
const overlapRatio = ref(0.5)
const processor = shallowRef<AudioWorkletNode>()
const loadError = ref('')
let disposed = false

const { isPlaying, clickHandler, error, pending } = useMicPlayback(audioCtx, input, analyser, () => {
  analyser.getFloatTimeDomainData(samples)
  plot.value?.draw(samples)
})

function configure(reset = false) {
  processor.value?.port.postMessage({ pitch: pitchRatio.value, overlap: overlapRatio.value, reset })
}

watch([pitchRatio, overlapRatio], () => configure())
watch(isPlaying, active => {
  if (active) input.connect(processor.value!)
  else {
    input.disconnect()
    configure(true)
  }
})

onMounted(async () => {
  try {
    await audioCtx.audioWorklet.addModule(workletUrl)
    if (disposed) return
    processor.value = new AudioWorkletNode(audioCtx, 'voice-processor', {
      channelCount: 1, channelCountMode: 'explicit', outputChannelCount: [1],
    })
    processor.value.connect(analyser)
    configure()
  } catch {
    loadError.value = '無法啟動變聲器，請用支援 AudioWorklet 的瀏覽器透過 HTTPS 開啟。'
  }
})

onBeforeUnmount(() => {
  disposed = true
  processor.value?.port.close()
  processor.value?.disconnect()
})
</script>

<template>
  <div id="source">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      Source
    </h1>
    <div class="text-center my-4">
      <button
        class="btn"
        :aria-pressed="isPlaying"
        @click="clickHandler"
      >
        Play / Pause
      </button>
      <button
        class="btn"
        @click="reset"
      >
        Reset
      </button>
    </div>
    <div id="config">
      <div class="audio-note">
        <h3>
          <label for="sourceType">音源：</label>
          <select
            id="sourceType"
            v-model="sourceType"
            class="styled-select"
          >
            <option value="0">
              振盪器
            </option>
            <option value="1">
              Audio Tag
            </option>
            <option value="2">
              麥克風
            </option>
          </select>
        </h3>

        <div v-show="sourceType==='0'">
          <div class="item">
            <label for="waveType">type : <span>{{ waveType }}</span></label>
            <select
              id="waveType"
              v-model="waveType"
              class="styled-select"
              @change="changeHandler"
            >
              <option
                value="sine"
                selected
              >
                sine
              </option>
              <option value="square">
                square
              </option>
              <option value="sawtooth">
                sawtooth
              </option>
              <option value="triangle">
                triangle
              </option>
            </select>
          </div>
          <div class="item">
            <label for="frequencyRange">frequency : <span>{{ frequency }}</span> </label>
            <input
              id="frequencyRange"
              v-model.number="frequency"
              type="range"
              min="0"
              max="4000"
              step="1"
              class="accent-primary"
              @input="changeHandler"
            >
          </div>
          <div class="item">
            <label for="detuneRange">detune : <span>{{ detune }}</span> </label>
            <input
              id="detuneRange"
              v-model.number="detune"
              type="range"
              min="-2000"
              max="2000"
              step="1"
              class="accent-primary"
              @input="changeHandler"
            >
          </div>
        </div>
        <div v-show="sourceType==='1'">
          <div class="item">
            <audio
              id="player"
              ref="player"
              controls
              preload="none"
              class="w-full accent-primary"
            >
              <source
                src="../static/Rainy_Day_Games.mp3"
                type="audio/mpeg"
              >
            </audio>
          </div>
        </div>
        <div v-show="sourceType ==='2'">
          <MicStatus
            :active="isPlaying"
            :pending="pending"
            :error="error"
            monitor
          />
          <pre
            v-if="micOutput"
            class="samples"
          >{{ micOutput }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { useRafFn } from '@vueuse/core'
import { useAudioContext } from '@/composables/useAudioContext'
import { useMicrophone } from '@/composables/useMicrophone'
import MicStatus from '@/components/MicStatus.vue'

const { audioCtx, resume } = useAudioContext()
const gainNode = audioCtx.createGain()
const analyser = audioCtx.createAnalyser()
analyser.fftSize = 1024
const mic = useMicrophone(audioCtx, analyser)
const { error, pending } = mic
const isPlaying = ref(false)
const sourceType = ref('0')
const player = ref<HTMLAudioElement>()
let oscillator: OscillatorNode | undefined
let audioSource: MediaElementAudioSourceNode | undefined
const waveType = ref<OscillatorType>('sine')
const frequency = ref(440)
const detune = ref(0)
const micOutput = ref('')
const samples = new Float32Array(analyser.fftSize)
const sampling = useRafFn(() => {
  analyser.getFloatTimeDomainData(samples)
  micOutput.value = samples.join(', ')
}, { immediate: false, fpsLimit: 10 })

async function clickHandler() {
  if (isPlaying.value || pending.value) {
    stop()
    return
  }
  resume()
  if (sourceType.value === '2') {
    if (!await mic.start()) return
    analyser.connect(gainNode)
    sampling.resume()
  }
  isPlaying.value = true
  gainNode.connect(audioCtx.destination)
}

function changeHandler() {
  if (!oscillator) return
  oscillator.type = waveType.value
  oscillator.frequency.value = frequency.value
  oscillator.detune.value = detune.value
}

function reset() {
  waveType.value = 'sine'
  frequency.value = 440
  detune.value = 0
  changeHandler()
}

function stop() {
  isPlaying.value = false
  gainNode.disconnect()
  mic.stop()
  analyser.disconnect()
  sampling.pause()
  micOutput.value = ''
}

function release() {
  stop()
  oscillator?.stop()
  oscillator?.disconnect()
  oscillator = undefined
  player.value?.pause()
  audioSource?.disconnect()
}

watch(sourceType, type => {
  release()
  if (type === '0') {
    oscillator = audioCtx.createOscillator()
    changeHandler()
    oscillator.connect(gainNode)
    oscillator.start()
  } else if (type === '1' && player.value) {
    // In the article the <audio> clock and the output gate are independent.
    audioSource ??= audioCtx.createMediaElementSource(player.value)
    audioSource.connect(gainNode)
    void player.value.play().catch(() => {
      // Native controls remain available when autoplay is blocked.
    })
  }
}, { immediate: true })

onBeforeUnmount(release)
</script>

<style scoped>
.samples {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 45vh;
  overflow-y: auto;
  font-size: .8rem;
  user-select: text;
}
</style>

<template>
  <div id="stereo-panner-node">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      Stereo Panner Node
    </h1>
    <DemoGuide />
    <div class="text-center my-4">
      <PlaybackButton
        :active="isPlaying"
        @click="clickHandler"
      />
      <button
        class="btn"
        @click="reset"
      >
        Reset
      </button>
    </div>
    <div id="config">
      <div class="audio-note">
        <h3><span>音源</span></h3>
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
        <RangeControl
          id="frequencyRange"
          v-model="frequency"
          label="frequency"
          unit="Hz"
          :min="0"
          :max="4000"
          :step="1"
          @input="changeHandler"
        />
        <RangeControl
          id="detuneRange"
          v-model="detune"
          label="detune"
          unit="ct"
          :min="-2000"
          :max="2000"
          :step="1"
          @input="changeHandler"
        />
      </div>
      <div class="audio-note">
        <h3><span>增益節點</span></h3>
        <RangeControl
          id="volumeRange"
          v-model="volume"
          label="volume"
          unit="×"
          :min="0"
          :max="5"
          :step="0.1"
          @input="changeHandler"
        />
      </div>
      <div class="audio-note">
        <h3><span>雙聲道節點</span></h3>
        <RangeControl
          id="pan"
          v-model="pan"
          label="pan"
          :min="-1"
          :max="1"
          :step="0.01"
          @input="changeHandler"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import DemoGuide from '@/components/DemoGuide.vue'
import PlaybackButton from '@/components/PlaybackButton.vue'
import RangeControl from '@/components/RangeControl.vue'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useAudioContext } from '@/composables/useAudioContext'

const { audioCtx, resume } = useAudioContext()
const oscillator = audioCtx.createOscillator()
const gainNode = audioCtx.createGain()
const stereoPanner = audioCtx.createStereoPanner()

const isPlaying = ref(false)
const waveType = ref<OscillatorType>('sine')
const frequency = ref(440)
const detune = ref(0)
const volume = ref(1)
const pan = ref(0)

function clickHandler() {
  if (isPlaying.value) {
    stop()
  } else {
    play()
  }
  isPlaying.value = !isPlaying.value
}

function changeHandler() {
  setNoteConfig()
}

function reset() {
  waveType.value = 'sine'
  frequency.value = 440
  detune.value = 0
  volume.value = 1
  pan.value = 0
  setNoteConfig()
}

function play() {
  resume()
  stereoPanner.connect(audioCtx.destination)
}

function stop() { stereoPanner.disconnect(audioCtx.destination) }

function setNoteConfig() {
  oscillator.type = waveType.value
  oscillator.frequency.value = frequency.value
  oscillator.detune.value = detune.value
  gainNode.gain.value = volume.value
  stereoPanner.pan.value = pan.value
}

onMounted(() => {
  setNoteConfig()
  oscillator.connect(gainNode)
  gainNode.connect(stereoPanner)
  oscillator.start()
})

onBeforeUnmount(() => {
  oscillator.stop()
  if (isPlaying.value) stereoPanner.disconnect(audioCtx.destination)
})
</script>

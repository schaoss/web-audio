<template>
  <div id="web-audio-api">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      Hello, Web Audio API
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
      <div class="audio-note">
        <h3><span>增益節點</span></h3>
        <div class="item">
          <label for="volumeRange">volume : <span>{{ volume }}</span> </label>
          <input
            id="volumeRange"
            v-model.number="volume"
            type="range"
            min="0"
            max="5"
            step="0.1"
            class="accent-primary"
            @input="changeHandler"
          >
        </div>
      </div>
      <div class="audio-note">
        <h3><span>濾波器節點</span></h3>
        <div class="item">
          <label for="filterType">filterType : <span>{{ filterType }}</span> </label>
          <select
            id="filterType"
            v-model="filterType"
            class="styled-select"
            @change="changeHandler"
          >
            <option
              value="allpass"
              selected
            >
              allpass
            </option>
            <option value="lowpass">
              lowpass
            </option>
            <option value="highpass">
              highpass
            </option>
            <option value="bandpass">
              bandpass
            </option>
            <option value="lowshelf">
              lowshelf
            </option>
            <option value="highshelf">
              highshelf
            </option>
            <option value="peaking">
              peaking
            </option>
            <option value="notch">
              notch
            </option>
          </select>
        </div>
        <div class="item">
          <label for="filterF">filterF : <span>{{ filterF }}</span> </label>
          <input
            id="filterF"
            v-model.number="filterF"
            type="range"
            min="0"
            max="4000"
            step="1"
            class="accent-primary"
            @input="changeHandler"
          >
        </div>
        <div class="item">
          <label for="filterQ">filterQ : <span>{{ filterQ }}</span> </label>
          <input
            id="filterQ"
            v-model.number="filterQ"
            type="range"
            min="0.01"
            max="1000"
            step="0.01"
            class="accent-primary"
            @input="changeHandler"
          >
        </div>
        <div class="item">
          <label for="filterGain">filterGain : <span>{{ filterGain }}</span> </label>
          <input
            id="filterGain"
            v-model.number="filterGain"
            type="range"
            min="0"
            max="5"
            step="0.1"
            class="accent-primary"
            @input="changeHandler"
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useAudioContext } from '@/composables/useAudioContext'

const { audioCtx, resume } = useAudioContext()
const oscillator = audioCtx.createOscillator()
const gainNode = audioCtx.createGain()
const filter = audioCtx.createBiquadFilter()

const isPlaying = ref(false)
const waveType = ref<OscillatorType>('sine')
const frequency = ref(440)
const detune = ref(0)
const volume = ref(1)
const filterType = ref<BiquadFilterType>('allpass')
const filterF = ref(350)
const filterQ = ref(1)
const filterGain = ref(0)

function setNoteConfig() {
  oscillator.type = waveType.value
  oscillator.frequency.value = frequency.value
  oscillator.detune.value = detune.value
  gainNode.gain.value = volume.value
  filter.type = filterType.value
  filter.frequency.value = filterF.value
  filter.Q.value = filterQ.value
  filter.gain.value = filterGain.value
}

function play() {
  resume()
  filter.connect(audioCtx.destination)
}

function stop() {
  filter.disconnect(audioCtx.destination)
}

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
  filterType.value = 'allpass'
  filterF.value = 350
  filterQ.value = 1
  filterGain.value = 0
  setNoteConfig()
}

onMounted(() => {
  setNoteConfig()
  oscillator.connect(gainNode)
  gainNode.connect(filter)
  oscillator.start()
})

onBeforeUnmount(() => {
  oscillator.stop()
  if (isPlaying.value) stop()
})
</script>

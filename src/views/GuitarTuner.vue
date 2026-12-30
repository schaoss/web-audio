<template>
  <div id="guitar-tuner">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      Guitar Tuner
    </h1>
    <div class="text-center my-4">
      <button
        class="btn"
        :aria-pressed="isPlaying"
        @click="playHandler"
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
        <h3><span>設定</span></h3>
        <div class="item">
          <label for="standardA4Range">A4 : <span>{{ standardA4 }}</span> </label>
          <input
            id="standardA4Range"
            v-model.number="standardA4"
            type="range"
            min="430"
            max="450"
            step="1"
            class="accent-primary"
            @input="changeConfigHandler"
          >
        </div>
        <div class="item">
          <label for="tuning">調弦法 : <span /></label>
          <select
            id="tuning"
            v-model="tuning"
            class="styled-select"
            @change="changeTuningHandler"
          >
            <option
              value="standard"
              selected
            >
              標準
            </option>
            <option value="1-step-down">
              降全音
            </option>
            <option value="drop-d">
              Drop D
            </option>
            <option value="open-e">
              Open E
            </option>
            <option value="open-d">
              Open D
            </option>
          </select>
        </div>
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
            @input="changeConfigHandler"
          >
        </div>
      </div>
    </div>
    <div id="notes">
      <button
        v-for="n in noteArr"
        :key="n"
        class="note"
        :aria-pressed="note === n"
        @click="changeNoteHandler(n)"
      >
        {{ n }}
      </button>
    </div>
    <div id="display">
      <h1 class="text-3xl font-bold text-center my-8">
        {{ note }}
      </h1>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useAudioContext } from '@/composables/useAudioContext'

const { audioCtx, resume } = useAudioContext()
const oscillator = audioCtx.createOscillator()
const gainNode = audioCtx.createGain()

const isPlaying = ref(false)
const waveType = ref<OscillatorType>('triangle')
const frequency = ref(440)
const detune = ref(0)
const volume = ref(1)

const standardA4 = ref(440)
const tuning = ref('standard')
const noteArr = ref(['E2','A2','D3','G3','B3','E4'])
const note = ref('-')

type TuningType = 'standard' | '1-step-down' | 'drop-d' | 'open-e' | 'open-d'

const noteNameMap: Record<string, number> = {
  'C': 0,
  'C#': 1,
  'Db': 1,
  'D': 2,
  'D#': 3,
  'Eb': 3,
  'E': 4,
  'F': 5,
  'F#': 6,
  'Gb': 6,
  'G': 7,
  'G#': 8,
  'Ab': 8,
  'A': 9,
  'A#': 10,
  'Bb': 10,
  'B': 11
}

const tuningNoteMap: Record<TuningType, string[]> = {
  'standard': ['E2','A2','D3','G3','B3','E4'],
  '1-step-down': ['D2','G2','C3','F3','A3','D4'],
  'drop-d': ['D2','A2','D3','G3','B3','E4'],
  'open-e': ['E2','B2','E3','G#3','B3','E4'],
  'open-d': ['D2','A2','D3','F#3','A3','D4']
}

function playHandler() {
  if (isPlaying.value) {
    stop()
    note.value = '-'
  } else {
    changeNoteHandler(note.value === '-' ? noteArr.value[0] : note.value)
    play()
  }
  isPlaying.value = !isPlaying.value
}

function changeTuningHandler() {
  const string = noteArr.value.indexOf(note.value)
  noteArr.value = getTuningNoteArr()
  if (string >= 0) changeNoteHandler(noteArr.value[string])
}

function changeNoteHandler(n: string) {
  note.value = n
  frequency.value = getFrequency(getSemitone(n))
  setNoteConfig()
}

function changeConfigHandler() {
  frequency.value = getFrequency(getSemitone(note.value))
  setNoteConfig()
}

function reset() {
  waveType.value = 'triangle'
  standardA4.value = 440
  detune.value = 0
  volume.value = 1
  changeConfigHandler()
}

function play() {
  resume()
  gainNode.connect(audioCtx.destination)
}

function stop() {
  gainNode.disconnect(audioCtx.destination)
}

function setNoteConfig() {
  oscillator.type = waveType.value
  oscillator.frequency.value = frequency.value
  oscillator.detune.value = detune.value
  gainNode.gain.value = volume.value
}

function getSemitone(n: string): number {
  if (!n || n === '-') return 69
  const noteName = n.slice(0, -1)
  const octave = parseInt(n.slice(-1))
  return (noteNameMap[noteName] ?? 0) + 12 * (1 + octave)
}

function getFrequency(semitone: number): number {
  return standardA4.value * Math.pow(2, (semitone - 69) / 12)
}

function getTuningNoteArr(): string[] {
  return tuningNoteMap[tuning.value as TuningType] ?? tuningNoteMap.standard
}

onMounted(() => {
  setNoteConfig()
  oscillator.connect(gainNode)
  oscillator.start()
})

onBeforeUnmount(() => {
  oscillator.stop()
  if (isPlaying.value) gainNode.disconnect(audioCtx.destination)
})
</script>

<style scoped>
#notes {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
}
.note {
  padding: 18px 0;
  cursor: pointer;
  border: 1px solid var(--border);
  background: var(--panel);
  border-radius: 8px;
  font-weight: 600;
}
.note:hover, .note[aria-pressed="true"] {
  border-color: #3692be;
  box-shadow: inset 0 0 0 1px #3692be;
}
@media (max-width: 480px) {
  #notes { grid-template-columns: repeat(3, 1fr); }
}
</style>

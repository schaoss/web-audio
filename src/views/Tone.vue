<template>
  <div
    id="tone"
    class="px-4"
  >
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      Tone.js
    </h1>
    <DemoGuide />
    <div class="content max-w-2xl mx-auto my-8 p-6 bg-white dark:bg-slate-800 rounded-lg shadow-lg">
      <h2 class="text-2xl font-bold text-center mb-4 dark:text-slate-300">
        {{ getChord }}
      </h2>
      <h3 class="text-xl text-center mb-6 dark:text-slate-300">
        {{ notes[0] }}, {{ notes[1] }}, {{ notes[2] }}, {{ notes[3] }}
      </h3>
      <div class="text-center">
        <PlaybackButton
          :active="isPlaying"
          @click="clickHandler"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import DemoGuide from '@/components/DemoGuide.vue'
import PlaybackButton from '@/components/PlaybackButton.vue'
import { ref, computed, onBeforeUnmount } from 'vue'
import * as Tone from 'tone'
import { Chord } from 'tonal'

const noteArr = [
  'C3', 'D3', 'E3', 'F3', 'G3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'B4'
]

const polySynth = new Tone.PolySynth(Tone.Synth).toDestination()

const notes = ref<string[]>(['-', '-', '-', '-'])
const isPlaying = ref(false)

let next = 0
const transport = Tone.getTransport()
const pattern = new Tone.Pattern(
  (time, note) => {
    polySynth.triggerAttackRelease(note, '1n', time)
    notes.value[next] = note
    next = (next + 1) % notes.value.length
  },
  noteArr,
  'randomOnce'
)

function clickHandler() {
  if (isPlaying.value) {
    transport.stop()
    pattern.stop(0)
    polySynth.releaseAll()
    next = 0
    notes.value = ['-', '-', '-', '-']
  } else {
    void Tone.start()
    transport.bpm.value = 80
    pattern.start(0)
    transport.start()
  }
  isPlaying.value = !isPlaying.value
}

const getChord = computed(() => {
  return notes.value.every(n => n !== '-') ? Chord.detect(notes.value)[0] || '-' : '-'
})

onBeforeUnmount(() => {
  transport.stop()
  pattern.dispose()
  polySynth.dispose()
})
</script>

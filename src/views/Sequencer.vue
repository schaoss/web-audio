<template>
  <div id="sequencer">
    <h1 class="sr-only">
      鼓組與旋律音序器
    </h1>
    <div
      id="config"
      :class="tab === 0 ? 'drum' : 'lead'"
    >
      <button
        :aria-label="tab === 0 ? '切換至旋律' : '切換至鼓組'"
        @click="tabHandler"
      >
        <Icon :name="tab === 0 ? 'drum' : 'music'" />
      </button>
      <button
        aria-label="隨機編排"
        @click="random"
      >
        <Icon name="random" />
      </button>
      <div id="play">
        <button
          :aria-label="isPlaying ? '暫停' : '播放'"
          :aria-pressed="isPlaying"
          @click="playHandler"
        >
          <Icon :name="isPlaying ? 'pause' : 'play'" />
        </button>
      </div>
      <div id="bpm">
        <button
          aria-label="減慢速度"
          :disabled="BPM <= 40"
          @click="decreaseBPM"
        >
          <Icon name="minus" />
        </button>
        <output>{{ BPM }} <small>bpm</small></output>
        <button
          aria-label="加快速度"
          :disabled="BPM >= 300"
          @click="increaseBPM"
        >
          <Icon name="plus" />
        </button>
      </div>
      <button
        v-if="undoRows"
        class="undo"
        aria-label="復原上次清除或隨機編排"
        title="復原"
        @click="undo"
      >
        <Icon name="undo" />
      </button>
      <button
        class="clear"
        aria-label="清除目前音軌"
        @click="reset"
      >
        <Icon name="trash-alt" />
      </button>
    </div>
    <div
      id="pad"
      @pointermove="move"
      @pointerup="endDrag"
      @pointercancel="endDrag"
      @lostpointercapture="endDrag"
    >
      <div id="timeLine">
        <div
          v-for="i in stepCount"
          :key="i"
          class="time"
          :class="{ active: index === i-1 }"
        />
      </div>
      <div
        :id="tab === 0 ? 'drum' : 'lead'"
        class="set"
      >
        <div
          v-for="(row, i) in rows"
          :key="row.name"
          :class="row.name"
        >
          <button
            v-for="(active, j) in row.steps"
            :key="j"
            class="item"
            :class="{ active }"
            :aria-label="row.name + ' 第 ' + (j + 1) + ' 格'"
            :aria-pressed="active"
            :data-row="i"
            :data-step="j"
            @pointerdown="beginDrag($event, i, j)"
            @click="keyboardClick($event, row.steps, j)"
          />
        </div>
      </div>
    </div>
    <slot name="menu" />
    <p class="rotate-tip">
      橫放手機，格子會更大
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onBeforeUnmount, toRef, watch } from 'vue'
import * as Tone from 'tone'
import Icon from '@/components/Icon.vue'
import { paintLine, type Cell } from '@/lib/stroke'
import Snare from '../lib/snare'
import { decodeSequence, drumNames, encodeSequence, leadNotes, stepCount } from '../lib/sequencerQuery'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const sequencer = reactive(decodeSequence(route.query))
const BPM = toRef(sequencer, 'bpm')

function updateLink() {
  // Keep the share fields in a stable order even after clearing a track and undoing it.
  const other = { ...route.query }
  for (const key of ['bpm', 'd', 'l']) delete other[key]
  void router.replace({ query: { ...encodeSequence(sequencer), ...other }, hash: route.hash })
}

// Pasting a different link can reuse the mounted sequencer.
watch(() => route.query, query => {
  if (route.name !== 'Sequencer') return
  const { bpm, d, l } = encodeSequence(sequencer)
  if (query.bpm === bpm && query.d === d && query.l === l) return
  discardUndo()
  Object.assign(sequencer, decodeSequence(query))
})

const tab = ref(0)
const rows = computed(() => tab.value === 0
  ? drumNames.map(name => ({ name, steps: sequencer.drum[name] }))
  : leadNotes.map((name, i) => ({ name, steps: sequencer.lead[i] })))
const isPlaying = ref(false)
const index = ref(-1)
let nextStep = 0
let playbackId = 0

const kick = new Tone.MembraneSynth({}).toDestination()
const tomL = new Tone.MembraneSynth({ octaves: 1 }).toDestination()
const tomM = new Tone.MembraneSynth({ octaves: 1 }).toDestination()
const tomH = new Tone.MembraneSynth({ octaves: 1 }).toDestination()
const hihat = new Tone.NoiseSynth({}).toDestination()
const snare = new Snare({ volume: -6 }).toDestination()
const clapFilter = new Tone.Filter({ type: 'bandpass', frequency: 1250, Q: 0.8 }).toDestination()
const clap = new Tone.NoiseSynth({
  volume: -3,
  envelope: { attack: 0.001, decay: 0.012, sustain: 0.35, release: 0.1 },
}).connect(clapFilter)
// Each row has a fixed pitch. Reuse its voice even while the previous hit is fading.
const leadVoices = leadNotes.map(() => new Tone.Synth({ volume: 2 }).toDestination())

kick.volume.value = 6
hihat.volume.value = -2
tomL.volume.value = 0
tomM.volume.value = 0
tomH.volume.value = 0

watch(BPM, bpm => { Tone.getTransport().bpm.value = bpm }, { immediate: true })
const repeatId = Tone.getTransport().scheduleRepeat(time => {
  if (!isPlaying.value) return
  const step = nextStep
  nextStep = (step + 1) % stepCount
  // Transport schedules ahead of playback. Draw the step when its audio starts.
  const id = playbackId
  Tone.getDraw().schedule(() => {
    if (id === playbackId) index.value = step
  }, time)

  if (sequencer.drum.kick[step]) kick.triggerAttackRelease('C1', '8n', time)
  if (sequencer.drum.hihat[step]) hihat.triggerAttackRelease('16n', time)
  if (sequencer.drum.snare[step]) snare.trigger(time)
  if (sequencer.drum.tomL[step]) tomL.triggerAttackRelease('G1', '8n', time)
  if (sequencer.drum.tomM[step]) tomM.triggerAttackRelease('C2', '8n', time)
  if (sequencer.drum.tomH[step]) tomH.triggerAttackRelease('E2', '8n', time)
  if (sequencer.drum.clap[step]) {
    // Slightly staggered noise bursts give the clap its attack.
    clap.triggerAttack(time, 0.8)
    clap.triggerAttack(time + 0.011, 0.65)
    clap.triggerAttackRelease(0.012, time + 0.023)
  }
  leadNotes.forEach((note, i) => {
    if (sequencer.lead[i][step]) leadVoices[i].triggerAttackRelease(note, '16n', time)
  })
}, '16n')

function playHandler() {
  if (isPlaying.value) {
    stop()
  } else {
    play()
  }
}

function tabHandler() {
  discardUndo()
  tab.value = (tab.value + 1) % 2
}

function decreaseBPM() {
  BPM.value = Math.max(40, BPM.value - 5)
  updateLink()
}

function increaseBPM() {
  BPM.value = Math.min(300, BPM.value + 5)
  updateLink()
}

const undoRows = ref<boolean[][]>()
let undoTimer: ReturnType<typeof setTimeout> | undefined

function discardUndo() {
  clearTimeout(undoTimer)
  undoRows.value = undefined
}

function rememberTrack() {
  discardUndo()
  undoRows.value = rows.value.map(row => [...row.steps])
  undoTimer = setTimeout(discardUndo, 8000)
}

function undo() {
  const saved = undoRows.value
  if (!saved) return
  rows.value.forEach((row, i) => row.steps.splice(0, stepCount, ...saved[i]))
  discardUndo()
  updateLink()
}

function reset() {
  if (!rows.value.some(row => row.steps.some(Boolean))) return
  rememberTrack()
  rows.value.forEach(row => row.steps.fill(false))
  updateLink()
}

function random() {
  rememberTrack()
  for (const { steps } of rows.value) {
    for (let i = 0; i < steps.length; i++) steps[i] = Math.random() > 0.8
  }
  updateLink()
}

function play() {
  void Tone.start()
  isPlaying.value = true
  Tone.getTransport().start()
}

function stop() {
  isPlaying.value = false
  playbackId++
  nextStep = 0
  Tone.getTransport().stop()
  index.value = -1
}

let stroke: { pointer: number, active: boolean, previous?: Cell } | undefined

function beginDrag(event: PointerEvent, row: number, step: number) {
  if (!event.isPrimary || event.button !== 0 || stroke) return
  discardUndo()
  const target = event.currentTarget as HTMLElement
  target.setPointerCapture(event.pointerId)
  const steps = rows.value[row].steps
  steps[step] = !steps[step]
  stroke = { pointer: event.pointerId, active: steps[step], previous: { row, step } }
}

function move(event: PointerEvent) {
  if (!stroke || stroke.pointer !== event.pointerId) return
  const cell = document.elementFromPoint(event.clientX, event.clientY)
  if (!(cell instanceof HTMLElement) || !cell.matches('#pad .item')) {
    stroke.previous = undefined
    return
  }
  const next = { row: Number(cell.dataset.row), step: Number(cell.dataset.step) }
  const previous = stroke.previous
  if (previous?.row === next.row && previous.step === next.step) return
  paintLine(rows.value.map(row => row.steps), previous ?? next, next, stroke.active)
  stroke.previous = next
}

function endDrag(event: PointerEvent) {
  if (stroke?.pointer !== event.pointerId) return
  if (event.type === 'pointerup') move(event)
  stroke = undefined
  updateLink()
}

function keyboardClick(event: MouseEvent, steps: boolean[], step: number) {
  if (event.detail !== 0) return
  discardUndo()
  steps[step] = !steps[step]
  updateLink()
}

onBeforeUnmount(() => {
  discardUndo()
  stop()
  Tone.getTransport().clear(repeatId)
  for (const node of [kick, hihat, snare, tomL, tomM, tomH, clap, clapFilter, ...leadVoices]) node.dispose()
})
</script>

<style lang="scss" scoped>
#sequencer {
  background-color: #222;
  min-height: 100%;
  --edge: clamp(6px, 1.5dvh, 14px);
  --menu-height: 44px;
  --menu-gap: 8px;
  padding: var(--edge) 0;
  --key: clamp(38px, min(6vw, 12dvh), 90px);

  .drum > button, #drum {
    background: linear-gradient(135deg, #ffd1c3, #f0f11f);
  }
  .lead > button, #lead {
    background: linear-gradient(135deg, #4ebeba, #2dc7fd);
  }
}

#config, #bpm {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

#config {
  padding: 0 4px;
  margin-bottom: 12px;
  button {
    width: var(--key);
    height: var(--key);
    border-radius: 10%;
    background: #f9f9f9;
    font-size: calc(var(--key) * .5);
    color: #222;
    cursor: pointer;
    &:disabled {
      opacity: .6;
    }
  }
  button.undo {
    color: #172b32;
    background-color: #99e6d9;
    background-image: none;
  }
  output {
    min-width: 3.4em;
    font-size: calc(var(--key) * .48);
    color: #f9f9f9;
    font-variant-numeric: tabular-nums;
    text-align: center;
    small {
      font-size: .55em;
    }
  }
}

#pad {
  touch-action: none;
}

:slotted(.inline-menu) {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: var(--menu-gap) 0 0 6px;
  width: var(--menu-height);
  height: var(--menu-height);
  border-radius: 8px;
  background: #303030;
  color: #d4d4d4;
  font-size: 20px;
  cursor: pointer;
  &:hover, &:focus-visible {
    background: #404040;
    color: white;
  }
}

#timeLine, .set > div {
  display: grid;
  grid-template-columns: repeat(16, minmax(0, 1fr));
}

#timeLine {
  align-items: center;
  height: 10px;
  margin-bottom: 5px;
  .time {
    height: 5px;
    background-color: #ff5733;
    opacity: .2;
    margin: 0 2px;
    border-radius: 5px;
    &.active {
      height: 10px;
      opacity: 1;
    }
  }
}

.set .item {
  background-color: #444;
  border: 2px solid #222;
  border-radius: 5px;
  box-shadow: 0 0 0 2px #222;
  cursor: pointer;
  --available: calc(100dvh - 2 * var(--edge) - var(--key) - 27px - var(--menu-height) - var(--menu-gap));
  height: clamp(min(32px, 8dvh), 6.25vw, var(--available) / 7);
  &.active {
    background-color: transparent;
  }
  &:focus-visible {
    outline: 2px solid white;
    outline-offset: -4px;
  }
}

.rotate-tip { display: none; }

@media (orientation: portrait) and (max-width: 560px) {
  .rotate-tip {
    display: block;
    text-align: center;
    color: #bcbcbc;
    font-size: 14px;
    margin: -33px 52px 0;
  }
}

/* On short landscape viewports keep the menu beside the playback controls. */
@media (orientation: landscape) and (min-width: 480px) and (max-width: 1024px) and (max-height: 540px) {
  #sequencer {
    --key: 44px;
    display: grid;
    grid-template-columns: calc(var(--menu-height) + 4px) minmax(0, 1fr);
    grid-template-rows: var(--key) minmax(0, 1fr);
    row-gap: 2px;
    height: 100%;
    padding: max(4px, env(safe-area-inset-top)) env(safe-area-inset-right)
      max(4px, env(safe-area-inset-bottom)) env(safe-area-inset-left);
  }

  :slotted(.inline-menu) {
    grid-area: 1 / 1;
    justify-self: start;
    margin: 0 0 0 4px;
  }

  #config {
    grid-area: 1 / 2;
    display: grid;
    // Reserve the undo slot so controls stay put when the timeout expires.
    grid-template-columns: 1fr 1fr var(--key) minmax(164px, 1.6fr) var(--key) var(--key);
    column-gap: clamp(4px, 1vw, 10px);
    .clear { grid-column: 6; }
    justify-items: center;
    padding-left: 0;
    margin: 0;
  }

  #pad {
    grid-area: 2 / 1 / 3 / -1;
    display: grid;
    grid-template-rows: 10px minmax(0, 1fr);
    row-gap: 2px;
  }

  #timeLine {
    margin: 0;
  }

  .set {
    display: grid;
    grid-auto-rows: minmax(0, 1fr);
  }

  .set .item {
    height: auto;
  }
}
</style>

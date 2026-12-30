<template>
  <div id="panner-node">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      2D Panner Node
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
          <label for="frequencyRange">frequency : <span>{{ frequency }}</span> </label>
          <input
            id="frequencyRange"
            v-model.number="frequency"
            type="range"
            min="0"
            max="1960"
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
    </div>
    <div
      id="drag-area"
      ref="area"
      data-role="drag-drop-container"
    >
      <button
        v-for="(position, key) in dragData"
        :id="key"
        :key="key"
        :style="{left: position.x + 'px', top: position.y + 'px'}"
        @pointerdown="grab"
        @pointermove="move($event, key)"
        @keydown="nudge($event, key)"
      >
        {{ key === 'source' ? '音源' : '聽者' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core'
import { reactive, ref, onMounted, onBeforeUnmount } from 'vue'
import { useAudioContext } from '@/composables/useAudioContext'

const { audioCtx, resume } = useAudioContext()
const oscillator = audioCtx.createOscillator()
const gainNode = audioCtx.createGain()
const panner = audioCtx.createPanner()
const listener = audioCtx.listener

const isPlaying = ref(false)
const waveType = ref<OscillatorType>('triangle')
const frequency = ref(440)
const detune = ref(0)
const volume = ref(1)

const area = ref<HTMLElement>()
const dragData = reactive({
  listener: { x: 0, y: 0 },
  source: { x: 0, y: 0 }
})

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
  frequency.value = 440
  volume.value = 1
  const x = (area.value!.clientWidth - diameter) / 2
  const y = (area.value!.clientHeight - diameter) / 2
  setPosition('listener', x + 20, y - 50)
  setPosition('source', x - 20, y + 50)
  setNoteConfig()
}

function play() {
  resume()
  panner.connect(audioCtx.destination)
}

function stop() {
  panner.disconnect(audioCtx.destination)
}

function setNoteConfig() {
  oscillator.type = waveType.value
  oscillator.frequency.value = frequency.value
  oscillator.detune.value = detune.value
  gainNode.gain.value = volume.value
}

type Target = keyof typeof dragData
const diameter = 70
let offsetX = 0
let offsetY = 0

function setPosition(key: Target, x: number, y: number) {
  const bounds = area.value!
  const point = dragData[key]
  point.x = Math.max(0, Math.min(x, bounds.clientWidth - diameter))
  point.y = Math.max(0, Math.min(y, bounds.clientHeight - diameter))
  const node = key === 'listener' ? listener : panner
  node.positionX.value = point.x
  node.positionY.value = point.y
}

function grab(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  offsetX = event.clientX - rect.left
  offsetY = event.clientY - rect.top
  target.setPointerCapture(event.pointerId)
}

function move(event: PointerEvent, key: Target) {
  if (!(event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) return
  const bounds = area.value!
  const rect = bounds.getBoundingClientRect()
  setPosition(key, event.clientX - rect.left - bounds.clientLeft - offsetX,
    event.clientY - rect.top - bounds.clientTop - offsetY)
}

function nudge(event: KeyboardEvent, key: Target) {
  const shifts: Record<string, number[]> = {
    ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5],
  }
  const delta = shifts[event.key]
  if (!delta) return
  event.preventDefault()
  setPosition(key, dragData[key].x + delta[0], dragData[key].y + delta[1])
}

useResizeObserver(area, () => {
  setPosition('listener', dragData.listener.x, dragData.listener.y)
  setPosition('source', dragData.source.x, dragData.source.y)
})

onMounted(() => {
  panner.positionZ.value = 1
  panner.rolloffFactor = 0.1
  reset()
  oscillator.connect(gainNode)
  gainNode.connect(panner)
  oscillator.start()
})

onBeforeUnmount(() => {
  oscillator.stop()
  if (isPlaying.value) stop()
})
</script>

<style lang="scss" scoped>
#config {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  .audio-note {
    margin-bottom: 0;
  }
  .item {
    grid-template-columns: 1fr;
  }
}

#drag-area {
  position: relative;
  margin: 16px auto;
  height: clamp(240px, 48dvh, 400px);
  border: 1px solid var(--border);
  border-radius: 10px;
  background: radial-gradient(var(--border) 1px, transparent 1px) center / 20px 20px;

  button {
    user-select: none;
    touch-action: none;
    position: absolute;
    width: 70px;
    height: 70px;
    border-radius: 50%;
    background-color: #277ba3;
    color: white;
    font-weight: 500;
    cursor: grab;
    &:active {
      cursor: grabbing;
    }
  }
  #source {
    background-color: #99691c;
  }
}
</style>

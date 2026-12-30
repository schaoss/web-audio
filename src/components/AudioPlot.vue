<template>
  <canvas
    ref="canvas"
    width="1024"
    height="300"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const props = defineProps<{ color: string }>()
const canvas = ref<HTMLCanvasElement>()

function draw(data: Float32Array | Uint8Array) {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, 1024, 300)
  ctx.fillStyle = props.color
  const scale = data instanceof Uint8Array ? 1 : 200
  for (let i = 0; i < 512; i++) {
    const height = Math.abs(data[i]) * scale + 2
    ctx.fillRect(i * 2, (300 - height) / 2, 2, height)
  }
}

onMounted(() => draw(new Uint8Array(512)))
defineExpose({ draw })
</script>

<style scoped>
canvas {
  width: 100%;
  height: clamp(160px, 35vh, 300px);
}
</style>

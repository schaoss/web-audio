<template>
  <!-- All SVGs are trusted, bundled Font Awesome assets. -->
  <span
    class="icon"
    aria-hidden="true"
    v-html="icons[name]"
  />
</template>

<script setup lang="ts">
import bars from '@fortawesome/fontawesome-free/svgs/solid/bars.svg?raw'
import times from '@fortawesome/fontawesome-free/svgs/solid/times.svg?raw'
import home from '@fortawesome/fontawesome-free/svgs/solid/home.svg?raw'
import square from '@fortawesome/fontawesome-free/svgs/solid/wave-square.svg?raw'
import guitar from '@fortawesome/fontawesome-free/svgs/solid/guitar.svg?raw'
import headphones from '@fortawesome/fontawesome-free/svgs/solid/headphones.svg?raw'
import cube from '@fortawesome/fontawesome-free/svgs/solid/cube.svg?raw'
import audio from '@fortawesome/fontawesome-free/svgs/solid/file-audio.svg?raw'
import chart from '@fortawesome/fontawesome-free/svgs/solid/chart-bar.svg?raw'
import microphone from '@fortawesome/fontawesome-free/svgs/solid/microphone.svg?raw'
import music from '@fortawesome/fontawesome-free/svgs/solid/music.svg?raw'
import drum from '@fortawesome/fontawesome-free/svgs/solid/drum.svg?raw'
import water from '@fortawesome/fontawesome-free/svgs/solid/water.svg?raw'
import book from '@fortawesome/fontawesome-free/svgs/solid/book-open.svg?raw'
import sun from '@fortawesome/fontawesome-free/svgs/solid/sun.svg?raw'
import moon from '@fortawesome/fontawesome-free/svgs/solid/moon.svg?raw'
import github from '@fortawesome/fontawesome-free/svgs/brands/github.svg?raw'
import random from '@fortawesome/fontawesome-free/svgs/solid/random.svg?raw'
import play from '@fortawesome/fontawesome-free/svgs/solid/play.svg?raw'
import pause from '@fortawesome/fontawesome-free/svgs/solid/pause.svg?raw'
import plus from '@fortawesome/fontawesome-free/svgs/solid/plus.svg?raw'
import minus from '@fortawesome/fontawesome-free/svgs/solid/minus.svg?raw'
import trash from '@fortawesome/fontawesome-free/svgs/solid/trash-alt.svg?raw'
import undo from '@fortawesome/fontawesome-free/svgs/solid/undo.svg?raw'

const icons = {
  bars, times, home, guitar, headphones, cube, microphone, music, drum, water, book, sun,
  moon, github, random, play, pause, plus, minus, undo, 'wave-square': square,
  'file-audio': audio, 'chart-bar': chart, 'trash-alt': trash,
}
defineProps<{ name: keyof typeof icons }>()
</script>

<style scoped>
.icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.15em;
  height: 1em;
  vertical-align: -.125em;
}
.icon :deep(svg) {
  width: 100%;
  height: 100%;
  fill: currentColor;
}
</style>

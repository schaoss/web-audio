<template>
  <div id="index">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      Web Audio
    </h1>
    <nav
      class="shortcuts"
      aria-label="快速體驗"
    >
      <router-link
        v-for="demo in featured"
        :key="demo.name"
        :to="demo.path"
      >
        <Icon :name="demo.icon" /> {{ demo.short }}
      </router-link>
    </nav>
    <div class="content">
      <div class="introduction">
        <p>如同一道好料理需要具備色、香、味，一個好網站除了好內容之外，也需要透過互動性更高的視覺、聽覺，來與內容相輔相成。</p>
        <p>本系列將從 Web Audio API 出發，以說明搭配範例，從實作中逐步認識 API 規格；並挑選數個主流、有趣的 Audio 相關套件，透過 JavaScript，玩轉聲音於程式的字裡行間。</p>
        <p>歡迎您與我一同踏上這趟旅程，讓我們於科技與藝術的交會處相逢，一起在音樂中肆意漫遊。</p>
      </div>
      <img
        src="@/assets/ironman-800.webp"
        srcset="@/assets/ironman-480.webp 480w, @/assets/ironman-800.webp 800w, @/assets/ironman-1280.webp 1280w, @/assets/ironman-1600.webp 1600w"
        sizes="(max-width: 672px) calc(100vw - 32px), (max-width: 1230px) 640px, (max-width: 1538px) 52vw, 800px"
        width="1707"
        height="853"
        alt="指揮家與管弦樂團"
      >
      <h2>跟著鐵人賽動手試</h2>
      <nav
        aria-label="全部範例"
        class="directory"
      >
        <router-link
          v-for="demo in demos"
          :key="demo.name"
          :to="demo.path"
        >
          <Icon :name="demo.icon" />
          {{ demo.title }}
        </router-link>
      </nav>
      <div class="links">
        <a href="https://github.com/schaoss/web-audio"><Icon name="github" /> GitHub 程式碼</a>
        <a href="https://ithelp.ithome.com.tw/users/20111380/ironman/1783"><Icon name="book" /> 鐵人賽系列文章</a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '@/components/Icon.vue'
import { demos, type Demo } from '@/lib/demos'

const shortcuts: [Demo['name'], string][] = [
  ['Sequencer', '音序器'], ['GuitarTuner2.0', '調音器'], ['VoiceChanger', '變聲器'],
]
const featured = shortcuts.map(([name, short]) => ({ ...demos.find(d => d.name === name)!, short }))
</script>

<style scoped>
.shortcuts {
  display: flex;
  justify-content: center;
  gap: clamp(6px, 2vw, 16px);
  margin: -8px auto 24px;
}
.shortcuts a, .directory a {
  display: flex;
  align-items: center;
  min-height: 44px;
  gap: 8px;
}
.shortcuts a {
  padding: 6px clamp(8px, 2vw, 18px);
  font-size: 15px;
  color: #10695f;
  background: #e4f5f1;
  border-radius: 10px;
}
html.dark .shortcuts a {
  background: #173b40;
  color: #99e6d9;
}
.directory {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  column-gap: 12px;
  margin-block: 8px 20px;
}
.directory a { border-bottom: 1px solid var(--border); }
h2 { font-size: 1.15rem; font-weight: 650; }
.content {
  line-height: 1.9;
  letter-spacing: .025em;
}
p {
  text-wrap: pretty;
}
.introduction p + p {
  margin-top: .85em;
}
img {
  width: 100%;
  height: auto;
}
html.dark img {
  filter: invert(1) hue-rotate(180deg);
}
.links {
  display: flex;
  flex-wrap: wrap;
  column-gap: 1.5rem;
  margin-top: .75rem;
}
a {
  padding: .35rem 0;
  color: #176e95;
  font-weight: 600;
}
html.dark a {
  color: #7dd3fc;
}
a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>

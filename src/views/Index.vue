<template>
  <div id="index">
    <h1 class="text-3xl font-bold text-center my-8 dark:text-white">
      Web Audio
    </h1>
    <div class="content">
      <div class="introduction">
        <p>如同一道好料理需要具備色、香、味，一個好網站除了好內容之外，也需要透過互動性更高的視覺、聽覺，來與內容相輔相成。</p>
        <p>本系列將從 Web Audio API 出發，以說明搭配範例，從實作中逐步認識 API 規格；並挑選數個主流、有趣的 Audio 相關套件，透過 JavaScript，玩轉聲音於程式的字裡行間。</p>
        <p>歡迎您與我一同踏上這趟旅程，讓我們於科技與藝術的交會處相逢，一起在音樂中肆意漫遊。</p>
      </div>
      <img
        src="@/assets/ironman.png"
        width="1707"
        height="853"
        alt="指揮家與管弦樂團"
      >
      <p>這個網站會呈現文章內提到的各種範例，讀者您可以參照文章任意賞玩。</p>
      <div class="links">
        <a href="https://github.com/schaoss/web-audio"><i class="fab fa-github" /> GitHub 程式碼</a>
        <a href="https://ithelp.ithome.com.tw/users/20111380/ironman/1783"><i class="fas fa-book-open" /> 鐵人賽系列文章</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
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

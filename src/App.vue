<template>
  <div
    class="shell font-sans text-slate-dark dark:text-slate-300 dark:bg-slate-900 overflow-hidden"
    @keydown.esc="closeMenu"
  >
    <!-- Backdrop overlay -->
    <Transition name="fade">
      <div
        v-if="isShow"
        class="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm z-40"
        @click="closeMenu"
      />
    </Transition>

    <!-- Sidebar -->
    <aside
      id="navigation"
      ref="sidebar"
      :inert="!isShow"
      class="fixed top-0 left-0 h-full w-64 bg-white dark:bg-slate-800 z-50 transform transition-transform duration-300 ease-out"
      :class="isShow ? 'translate-x-0 shadow-2xl' : '-translate-x-full'"
    >
      <Nav @click="closeMenu" />
    </aside>

    <!-- Menu trigger button -->
    <button
      v-if="$route.name !== 'Sequencer' || isShow"
      id="menuTrigger"
      ref="trigger"
      aria-controls="navigation"
      :aria-expanded="isShow"
      class="menu-trigger"
      :class="{ open: isShow }"
      :aria-label="isShow ? '關閉選單' : '開啟選單'"
      @click="toggleMenu()"
    >
      <Icon :name="isShow ? 'times' : 'bars'" />
    </button>

    <!-- Main content -->
    <main
      ref="content"
      :inert="isShow"
      class="h-full overflow-auto"
    >
      <router-view v-slot="{ Component }">
        <component :is="Component">
          <template #menu>
            <button
              ref="inlineTrigger"
              class="inline-menu"
              aria-label="範例目錄"
              aria-controls="navigation"
              :aria-expanded="isShow"
              @click="toggleMenu"
            >
              <Icon name="bars" />
            </button>
          </template>
        </component>
      </router-view>
    </main>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Icon from '@/components/Icon.vue'
import Nav from '@/components/Nav.vue'

const isShow = ref(false)
const sidebar = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const inlineTrigger = ref<HTMLButtonElement>()
const content = ref<HTMLElement>()
const route = useRoute()

async function closeMenu() {
  if (!isShow.value) return
  isShow.value = false
  await nextTick()
  const opener = inlineTrigger.value ?? trigger.value
  opener?.focus({ preventScroll: true })
}

async function toggleMenu() {
  if (isShow.value) return closeMenu()
  isShow.value = true
  await nextTick()
  const active = sidebar.value?.querySelector<HTMLElement>('[aria-current="page"]')
  active?.focus({ preventScroll: true })
  active?.scrollIntoView({ block: 'center', inline: 'nearest' })
}

watch(() => route.path, () => {
  closeMenu()
  content.value?.scrollTo(0, 0)
})
</script>

<style>
.shell {
  height: 100vh;
  height: 100dvh;
}
#navigation {
  width: min(16rem, 100vw - 64px);
}
#menuTrigger.open {
  left: min(17rem, 100vw - 52px);
}

::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
}

html.dark ::-webkit-scrollbar-track {
  background: #1e293b;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 5px;
}

html.dark ::-webkit-scrollbar-thumb {
  background: #475569;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

html.dark ::-webkit-scrollbar-thumb:hover {
  background: #64748b;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

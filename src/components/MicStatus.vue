<template>
  <p
    class="mic-status"
    role="status"
  >
    <span
      v-if="error"
      class="text-red-700 dark:text-red-300"
    >{{ error }} 請再按一次重試。</span>
    <span v-else-if="pending">等待麥克風授權中，可再按一次取消。</span>
    <span v-else-if="active">麥克風使用中，停止後即釋放。</span>
    <span v-else>啟動後才會使用麥克風。{{ monitor ? '請戴上耳機，避免回授。' : '' }}</span>
  </p>
</template>

<script setup lang="ts">
defineProps<{ active: boolean, pending: boolean, error: string, monitor?: boolean }>()
</script>

<style scoped>
.mic-status {
  font-size: .9rem;
  text-align: center;
  margin: 12px auto;
}
</style>

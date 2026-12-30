<template>
  <div class="item">
    <div class="range-header">
      <label :for="id">{{ label }}</label>
      <span class="reading">
        <input
          type="number"
          :inputmode="min < 0 ? 'text' : 'decimal'"
          :aria-label="label + ' 精確數值' + (unit ? ' ' + unit : '')"
          :min="min"
          :max="max"
          :step="step"
          :value="model"
          @focus="selectValue"
          @change="commit"
          @keydown.enter.prevent="blur"
          @keydown.esc.stop="cancel"
        >
        <span v-if="unit">{{ unit }}</span>
      </span>
    </div>
    <input
      :id="id"
      ref="slider"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="model"
      :aria-valuetext="unit ? model + ' ' + unit : undefined"
      class="accent-primary"
      @input="apply"
    >
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ id: string, label: string, unit?: string, min: number, max: number, step: number }>()
const model = defineModel<number>({ required: true })
const emit = defineEmits<{ input: [] }>()
const slider = ref<HTMLInputElement>()

function apply() {
  model.value = slider.value!.valueAsNumber
  emit('input')
}

function commit(event: Event) {
  const input = event.target as HTMLInputElement
  if (Number.isFinite(input.valueAsNumber)) {
    // Use exactly the same bounds and step rounding as a drag on the native slider.
    slider.value!.valueAsNumber = input.valueAsNumber
    input.value = slider.value!.value
    apply()
  } else {
    input.value = String(model.value)
  }
}

function selectValue(event: Event) {
  (event.target as HTMLInputElement).select()
}

function blur(event: Event) {
  (event.target as HTMLInputElement).blur()
}

function cancel(event: Event) {
  const input = event.target as HTMLInputElement
  input.value = String(model.value)
  input.blur()
}
</script>

<style scoped>
.range-header, .reading {
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: space-between;
}
.range-header {
  flex-wrap: wrap;
}
.reading {
  font-size: 13px;
  color: #0e7067;
}
html.dark .reading {
  color: #82e4d4;
}
.reading input[type="number"] {
  appearance: textfield;
  font-size: 16px;
  font-weight: 600;
  width: 6.7ch;
  height: 38px;
  background: transparent;
  text-align: right;
  border-bottom: 1px dotted currentColor;
  cursor: text;
}
.reading input::-webkit-inner-spin-button, .reading input::-webkit-outer-spin-button {
  appearance: none;
  margin: 0;
}
</style>

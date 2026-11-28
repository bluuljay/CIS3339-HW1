<script setup>
// Inline feedback block for loading / error / success / empty states
defineProps({
  type: { type: String, default: 'info' }, // info | success | error | loading | empty
  message: { type: String, default: '' },
});
</script>

<template>
  <div
    v-if="message || $slots.default"
    class="status"
    :class="`status-${type}`"
    :role="type === 'error' ? 'alert' : 'status'"
  >
    <span v-if="type === 'loading'" class="spinner" aria-hidden="true"></span>
    <span>{{ message }}<slot /></span>
  </div>
</template>

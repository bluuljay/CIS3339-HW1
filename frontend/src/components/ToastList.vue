<script setup>
import { storeToRefs } from 'pinia';
import { useNotificationStore } from '../stores/notifications';

const store = useNotificationStore();
const { messages } = storeToRefs(store);
</script>

<template>
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="toast"
        :class="`toast-${msg.type}`"
        :role="msg.type === 'error' ? 'alert' : 'status'"
      >
        <span>{{ msg.text }}</span>
        <button type="button" class="toast-close" aria-label="Dismiss message" @click="store.dismiss(msg.id)">
          &times;
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

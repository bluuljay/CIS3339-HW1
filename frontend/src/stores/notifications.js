import { defineStore } from 'pinia';
import { ref } from 'vue';

// App-wide toast messages shared by every view
export const useNotificationStore = defineStore('notifications', () => {
  const messages = ref([]);
  let nextId = 1;

  function notify(text, type = 'success', timeout = 4000) {
    const id = nextId++;
    messages.value.push({ id, text, type });
    if (timeout) setTimeout(() => dismiss(id), timeout);
  }

  function dismiss(id) {
    messages.value = messages.value.filter((m) => m.id !== id);
  }

  return {
    messages,
    notify,
    dismiss,
    success: (text) => notify(text, 'success'),
    error: (text) => notify(text, 'error', 6000),
  };
});

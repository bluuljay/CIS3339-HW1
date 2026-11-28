<script setup>
import { ref } from 'vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '../stores/students';

const emit = defineEmits(['results']);
const studentStore = useStudentStore();

const term = ref('');
const searching = ref(false);
const error = ref('');

async function search() {
  error.value = '';
  if (!term.value.trim()) {
    error.value = 'Enter a name or student ID to search.';
    return;
  }
  searching.value = true;
  try {
    const results = await studentStore.searchStudents(term.value);
    emit('results', { term: term.value.trim(), results });
  } catch (err) {
    error.value = err.message;
  } finally {
    searching.value = false;
  }
}

function clear() {
  term.value = '';
  error.value = '';
  emit('results', null);
}
</script>

<template>
  <form class="form search-form" role="search" novalidate @submit.prevent="search">
    <div class="field grow">
      <label for="student-search">Student name or ID</label>
      <input
        id="student-search"
        v-model="term"
        type="search"
        placeholder="e.g. John or 1001"
        :aria-invalid="!!error"
        aria-describedby="student-search-help"
      />
      <small id="student-search-help" class="hint">Partial, case-insensitive name match or exact ID.</small>
    </div>
    <div class="form-actions inline">
      <button class="btn btn-primary" type="submit" :disabled="searching">
        {{ searching ? 'Searching…' : 'Search' }}
      </button>
      <button class="btn btn-ghost" type="button" @click="clear">Clear</button>
    </div>
  </form>
  <StatusMessage type="error" :message="error" />
</template>

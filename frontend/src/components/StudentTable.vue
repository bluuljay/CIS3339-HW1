<script setup>
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, default: 'Students' },
  deletingId: { type: String, default: '' },
  showActions: { type: Boolean, default: true },
});
const emit = defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="table">
      <caption class="sr-only">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
          <th v-if="showActions" scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="s in students" :key="s.studentId">
          <td data-label="Name">{{ s.name }}</td>
          <td data-label="Student ID">{{ s.studentId }}</td>
          <td data-label="Phone">{{ s.phone }}</td>
          <td data-label="ZIP">{{ s.zip }}</td>
          <td v-if="showActions" class="actions">
            <button
              type="button"
              class="btn btn-danger btn-sm"
              :disabled="deletingId === s.studentId"
              :aria-label="`Delete student ${s.name}`"
              @click="emit('delete', s)"
            >
              {{ deletingId === s.studentId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

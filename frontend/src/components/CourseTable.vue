<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: '' },
});
const emit = defineEmits(['delete', 'roster']);
</script>

<template>
  <div class="table-wrap">
    <table class="table">
      <caption class="sr-only">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course Name</th>
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in courses" :key="c.courseId">
          <td data-label="Course ID"><strong>{{ c.courseId }}</strong></td>
          <td data-label="Course Name">{{ c.name }}</td>
          <td class="actions">
            <button type="button" class="btn btn-ghost btn-sm" :aria-label="`View roster for ${c.courseId}`" @click="emit('roster', c)">
              Roster
            </button>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              :disabled="deletingId === c.courseId"
              :aria-label="`Delete course ${c.courseId}`"
              @click="emit('delete', c)"
            >
              {{ deletingId === c.courseId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { useCourseStore } from '../stores/courses';
import { storeToRefs } from 'pinia';

const model = defineModel({ type: String, default: '' });
defineProps({
  id: { type: String, required: true },
  label: { type: String, default: 'Course' },
  error: { type: String, default: '' },
});
const { sortedCourses } = storeToRefs(useCourseStore());
</script>

<template>
  <div class="field" :class="{ 'has-error': error }">
    <label :for="id">{{ label }}</label>
    <select :id="id" v-model="model" :aria-invalid="!!error" :aria-describedby="error ? `${id}-error` : undefined">
      <option value="" disabled>-- Select Course --</option>
      <option v-for="c in sortedCourses" :key="c.courseId" :value="c.courseId">
        {{ c.name }} ({{ c.courseId }})
      </option>
    </select>
    <small v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</small>
  </div>
</template>

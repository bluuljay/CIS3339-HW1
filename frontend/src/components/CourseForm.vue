<script setup>
import { reactive, ref } from 'vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '../stores/courses';
import { useNotificationStore } from '../stores/notifications';

const courseStore = useCourseStore();
const notifications = useNotificationStore();

const form = reactive({ courseId: '', name: '' });
const errors = reactive({ courseId: '', name: '' });
const submitting = ref(false);
const serverError = ref('');

function validate() {
  const id = form.courseId.trim().toUpperCase();
  errors.courseId = id ? '' : 'Course ID is required.';
  errors.name = form.name.trim() ? '' : 'Course name is required.';
  if (!errors.courseId && courseStore.courses.some((c) => c.courseId === id)) {
    errors.courseId = `Course ${id} already exists.`;
  }
  return !errors.courseId && !errors.name;
}

async function submit() {
  serverError.value = '';
  if (!validate()) return;
  submitting.value = true;
  try {
    const { course } = await courseStore.addCourse({ ...form });
    notifications.success(`Course ${course.courseId} – ${course.name} added.`);
    form.courseId = '';
    form.name = '';
  } catch (err) {
    serverError.value = err.message;
    if (err.status === 409) errors.courseId = err.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <div class="form-grid">
      <FormField id="course-id" v-model="form.courseId" label="Course ID" required :error="errors.courseId" placeholder="e.g. CIS 3339" />
      <FormField id="course-name" v-model="form.name" label="Course Name" required :error="errors.name" placeholder="e.g. Enterprise Applications Development" />
    </div>
    <StatusMessage type="error" :message="serverError" />
    <div class="form-actions">
      <button class="btn btn-primary" type="submit" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add Course' }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { reactive, ref, computed } from 'vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '../stores/students';
import { useNotificationStore } from '../stores/notifications';

const studentStore = useStudentStore();
const notifications = useNotificationStore();

const form = reactive({ name: '', studentId: '', phone: '', zip: '' });
const errors = reactive({ name: '', studentId: '', phone: '', zip: '' });
const submitting = ref(false);
const serverError = ref('');

const isDirty = computed(() => Object.values(form).some((v) => v.trim() !== ''));

function validate() {
  errors.name = form.name.trim() ? '' : 'Name is required.';
  errors.studentId = !form.studentId.trim()
    ? 'Student ID is required.'
    : /^\d+$/.test(form.studentId.trim())
      ? ''
      : 'Student ID must contain only digits.';
  errors.phone = !form.phone.trim()
    ? 'Phone number is required.'
    : /^[0-9()+\-.\s]{7,20}$/.test(form.phone.trim())
      ? ''
      : 'Enter a valid phone number (e.g. 555-1234).';
  errors.zip = !form.zip.trim()
    ? 'ZIP code is required.'
    : /^\d{5}(-\d{4})?$/.test(form.zip.trim())
      ? ''
      : 'ZIP code must be 5 digits.';

  // Quick client-side duplicate check against loaded data (server checks too)
  if (!errors.studentId && studentStore.students.some((s) => s.studentId === form.studentId.trim())) {
    errors.studentId = `Student ID ${form.studentId.trim()} already exists.`;
  }
  return Object.values(errors).every((e) => !e);
}

function reset() {
  Object.keys(form).forEach((k) => (form[k] = ''));
  Object.keys(errors).forEach((k) => (errors[k] = ''));
  serverError.value = '';
}

async function submit() {
  serverError.value = '';
  if (!validate()) return;
  submitting.value = true;
  try {
    const { student } = await studentStore.addStudent({ ...form });
    notifications.success(`Student "${student.name}" (ID ${student.studentId}) added.`);
    reset();
  } catch (err) {
    serverError.value = err.message;
    if (err.status === 409) errors.studentId = err.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <div class="form-grid">
      <FormField id="student-name" v-model="form.name" label="Name" required :error="errors.name" autocomplete="name" placeholder="e.g. John" />
      <FormField id="student-id" v-model="form.studentId" label="Student ID" required inputmode="numeric" :error="errors.studentId" placeholder="e.g. 1001" />
      <FormField id="student-phone" v-model="form.phone" label="Phone" type="tel" required :error="errors.phone" autocomplete="tel" placeholder="e.g. 555-1234" />
      <FormField id="student-zip" v-model="form.zip" label="ZIP Code" required inputmode="numeric" :error="errors.zip" autocomplete="postal-code" placeholder="e.g. 77001" />
    </div>
    <StatusMessage type="error" :message="serverError" />
    <div class="form-actions">
      <button class="btn btn-primary" type="submit" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add Student' }}
      </button>
      <button class="btn btn-ghost" type="button" :disabled="!isDirty || submitting" @click="reset">Clear</button>
    </div>
  </form>
</template>

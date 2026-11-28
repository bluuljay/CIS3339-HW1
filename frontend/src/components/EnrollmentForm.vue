<script setup>
import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import CourseSelect from './CourseSelect.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '../stores/students';
import { useCourseStore } from '../stores/courses';
import { useEnrollmentStore } from '../stores/enrollments';
import { useNotificationStore } from '../stores/notifications';

const { sortedStudents } = storeToRefs(useStudentStore());
const { sortedCourses } = storeToRefs(useCourseStore());
const enrollmentStore = useEnrollmentStore();
const notifications = useNotificationStore();

const studentId = ref('');
const courseId = ref('');
const errors = ref({ student: '', course: '' });
const serverError = ref('');
const submitting = ref(false);

const canEnroll = computed(() => sortedStudents.value.length > 0 && sortedCourses.value.length > 0);

async function submit() {
  serverError.value = '';
  errors.value = {
    student: studentId.value ? '' : 'Please select a student.',
    course: courseId.value ? '' : 'Please select a course.',
  };
  if (errors.value.student || errors.value.course) return;

  submitting.value = true;
  try {
    const result = await enrollmentStore.enroll(studentId.value, courseId.value);
    notifications.success(result.message);
    studentId.value = '';
  } catch (err) {
    serverError.value = err.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <StatusMessage
    v-if="!canEnroll"
    type="empty"
    message="You need at least one student and one course before creating an enrollment."
  />
  <form class="form" novalidate @submit.prevent="submit">
    <div class="form-grid">
      <div class="field" :class="{ 'has-error': errors.student }">
        <label for="enroll-student">Student</label>
        <select
          id="enroll-student"
          v-model="studentId"
          :aria-invalid="!!errors.student"
          :aria-describedby="errors.student ? 'enroll-student-error' : undefined"
        >
          <option value="" disabled>-- Select Student --</option>
          <option v-for="s in sortedStudents" :key="s.studentId" :value="s.studentId">
            {{ s.name }} ({{ s.studentId }})
          </option>
        </select>
        <small v-if="errors.student" id="enroll-student-error" class="field-error">{{ errors.student }}</small>
      </div>
      <CourseSelect id="enroll-course" v-model="courseId" :error="errors.course" />
    </div>
    <StatusMessage type="error" :message="serverError" />
    <div class="form-actions">
      <button class="btn btn-primary" type="submit" :disabled="submitting || !canEnroll">
        {{ submitting ? 'Enrolling…' : 'Enroll Student' }}
      </button>
    </div>
  </form>
</template>

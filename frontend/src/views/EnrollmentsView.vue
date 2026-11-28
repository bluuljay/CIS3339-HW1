<script setup>
import { onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import BaseCard from '../components/BaseCard.vue';
import EnrollmentForm from '../components/EnrollmentForm.vue';
import CourseRoster from '../components/CourseRoster.vue';
import StatusMessage from '../components/StatusMessage.vue';
import { useStudentStore } from '../stores/students';
import { useCourseStore } from '../stores/courses';

const route = useRoute();
const studentStore = useStudentStore();
const courseStore = useCourseStore();
const { loading: studentsLoading, error: studentsError } = storeToRefs(studentStore);
const { loading: coursesLoading, error: coursesError } = storeToRefs(courseStore);

const loading = computed(() => studentsLoading.value || coursesLoading.value);
const loadError = computed(() => studentsError.value || coursesError.value);
const initialCourse = computed(() => (route.query.course ? String(route.query.course) : ''));

// Dropdowns are populated from the backend every time the view opens
onMounted(() => Promise.all([studentStore.fetchStudents(), courseStore.fetchCourses()]));
</script>

<template>
  <div class="page">
    <div class="page-head">
      <h1>Enrollments</h1>
      <p class="muted">Enroll students in courses and view course rosters.</p>
    </div>

    <StatusMessage v-if="loading" type="loading" message="Loading students and courses…" />
    <StatusMessage v-else-if="loadError" type="error" :message="loadError" />

    <div class="grid-2">
      <BaseCard title="Enroll a Student" subtitle="A student can be enrolled in a course only once.">
        <EnrollmentForm />
      </BaseCard>
      <BaseCard title="Students in Course">
        <CourseRoster :initial-course="initialCourse" />
      </BaseCard>
    </div>
  </div>
</template>

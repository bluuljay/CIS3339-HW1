<script setup>
import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useStudentStore } from '../stores/students';
import { useCourseStore } from '../stores/courses';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const { count: studentCount, loaded: studentsLoaded, error: studentError } = storeToRefs(studentStore);
const { count: courseCount, loaded: coursesLoaded, error: courseError } = storeToRefs(courseStore);

onMounted(() => {
  studentStore.fetchStudents();
  courseStore.fetchCourses();
});

const tiles = [
  { to: '/students', title: 'Students', text: 'Add, search and delete student records.' },
  { to: '/courses', title: 'Courses', text: 'Create and manage the course catalog.' },
  { to: '/enrollments', title: 'Enrollments', text: 'Enroll students and view course rosters.' },
];
</script>

<template>
  <div class="page">
    <section class="hero">
      <h1>Student Management System</h1>
      <p>Manage students, courses and enrollments, all stored in MongoDB.</p>
    </section>

    <div class="stats" aria-live="polite">
      <div class="stat">
        <span class="stat-value">{{ studentsLoaded ? studentCount : '–' }}</span>
        <span class="stat-label">Students</span>
      </div>
      <div class="stat">
        <span class="stat-value">{{ coursesLoaded ? courseCount : '–' }}</span>
        <span class="stat-label">Courses</span>
      </div>
    </div>
    <p v-if="studentError || courseError" class="status status-error" role="alert">
      {{ studentError || courseError }}
    </p>

    <div class="tiles">
      <RouterLink v-for="t in tiles" :key="t.to" :to="t.to" class="tile">
        <h2>{{ t.title }}</h2>
        <p>{{ t.text }}</p>
        <span class="tile-link" aria-hidden="true">Open &rarr;</span>
      </RouterLink>
    </div>
  </div>
</template>

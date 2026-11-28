import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '../api';

export const useEnrollmentStore = defineStore('enrollments', () => {
  const selectedCourseId = ref('');
  const roster = ref([]);
  const loading = ref(false);
  const error = ref('');
  const rosterLoaded = ref(false);

  const rosterCount = computed(() => roster.value.length);

  async function fetchRoster(courseId = selectedCourseId.value) {
    if (!courseId) return;
    selectedCourseId.value = courseId;
    loading.value = true;
    error.value = '';
    try {
      roster.value = await api.getRoster(courseId);
      rosterLoaded.value = true;
    } catch (err) {
      roster.value = [];
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function enroll(studentId, courseId) {
    const result = await api.enroll(studentId, courseId);
    // Keep the visible roster in sync if it's showing the same course
    if (rosterLoaded.value && selectedCourseId.value === courseId) {
      await fetchRoster(courseId);
    }
    return result;
  }

  async function drop(enrollmentId) {
    const result = await api.dropEnrollment(enrollmentId);
    roster.value = roster.value.filter((e) => e._id !== enrollmentId);
    return result;
  }

  // Called when a student/course is deleted elsewhere so stale rows disappear
  function reset() {
    roster.value = [];
    rosterLoaded.value = false;
    selectedCourseId.value = '';
    error.value = '';
  }

  return {
    selectedCourseId,
    roster,
    loading,
    error,
    rosterLoaded,
    rosterCount,
    fetchRoster,
    enroll,
    drop,
    reset,
  };
});

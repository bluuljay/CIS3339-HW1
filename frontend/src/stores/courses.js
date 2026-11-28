import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '../api';

export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const error = ref('');
  const loaded = ref(false);

  const count = computed(() => courses.value.length);
  const sortedCourses = computed(() =>
    [...courses.value].sort((a, b) => a.courseId.localeCompare(b.courseId))
  );

  async function fetchCourses() {
    loading.value = true;
    error.value = '';
    try {
      courses.value = await api.getCourses();
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(course) {
    const result = await api.addCourse(course);
    courses.value.push(result.course);
    return result;
  }

  async function deleteCourse(courseId) {
    const result = await api.deleteCourse(courseId);
    courses.value = courses.value.filter((c) => c.courseId !== courseId);
    return result;
  }

  return {
    courses,
    loading,
    error,
    loaded,
    count,
    sortedCourses,
    fetchCourses,
    addCourse,
    deleteCourse,
  };
});

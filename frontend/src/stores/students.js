import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '../api';

export const useStudentStore = defineStore('students', () => {
  const students = ref([]);
  const loading = ref(false);
  const error = ref('');
  const loaded = ref(false);

  const count = computed(() => students.value.length);
  const sortedStudents = computed(() =>
    [...students.value].sort((a, b) => a.name.localeCompare(b.name))
  );

  async function fetchStudents() {
    loading.value = true;
    error.value = '';
    try {
      students.value = await api.getStudents();
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  // Search is done on the server so it always reflects what's in MongoDB
  async function searchStudents(term) {
    return api.getStudents(term.trim());
  }

  async function addStudent(student) {
    const result = await api.addStudent(student);
    students.value.push(result.student);
    return result;
  }

  async function deleteStudent(studentId) {
    const result = await api.deleteStudent(studentId);
    students.value = students.value.filter((s) => s.studentId !== studentId);
    return result;
  }

  return {
    students,
    loading,
    error,
    loaded,
    count,
    sortedStudents,
    fetchStudents,
    searchStudents,
    addStudent,
    deleteStudent,
  };
});

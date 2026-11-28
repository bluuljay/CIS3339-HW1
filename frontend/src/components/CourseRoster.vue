<script setup>
import { ref, computed, watch } from 'vue';
import { storeToRefs } from 'pinia';
import CourseSelect from './CourseSelect.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '../stores/courses';
import { useEnrollmentStore } from '../stores/enrollments';
import { useNotificationStore } from '../stores/notifications';

const props = defineProps({
  initialCourse: { type: String, default: '' },
});

const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const notifications = useNotificationStore();
const { roster, loading, error, rosterLoaded, selectedCourseId, rosterCount } = storeToRefs(enrollmentStore);

const courseId = ref(props.initialCourse || selectedCourseId.value || '');
const selectError = ref('');
const droppingId = ref('');

const shownCourse = computed(() => courseStore.courses.find((c) => c.courseId === selectedCourseId.value));

watch(
  () => props.initialCourse,
  (value) => {
    if (value) {
      courseId.value = value;
      list();
    }
  },
  { immediate: true }
);

function list() {
  selectError.value = courseId.value ? '' : 'Please select a course.';
  if (!selectError.value) enrollmentStore.fetchRoster(courseId.value);
}

async function drop(entry) {
  if (!window.confirm(`Remove ${entry.student.name} from ${entry.course.courseId}?`)) return;
  droppingId.value = entry._id;
  try {
    await enrollmentStore.drop(entry._id);
    notifications.success(`${entry.student.name} removed from ${entry.course.courseId}.`);
  } catch (err) {
    notifications.error(err.message);
  } finally {
    droppingId.value = '';
  }
}
</script>

<template>
  <form class="form search-form" novalidate @submit.prevent="list">
    <CourseSelect id="roster-course" v-model="courseId" label="Select Course" :error="selectError" class="grow" />
    <div class="form-actions inline">
      <button class="btn btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Loading…' : 'List Students' }}
      </button>
    </div>
  </form>

  <StatusMessage v-if="loading" type="loading" message="Loading roster…" />
  <StatusMessage v-else-if="error" type="error" :message="error" />
  <template v-else-if="rosterLoaded">
    <h3 class="roster-title">
      {{ shownCourse ? `${shownCourse.name} (${shownCourse.courseId})` : selectedCourseId }}
      <span class="badge">{{ rosterCount }} enrolled</span>
    </h3>
    <StatusMessage v-if="rosterCount === 0" type="empty" message="No students are enrolled in this course yet." />
    <div v-else class="table-wrap">
      <table class="table">
        <caption class="sr-only">Students enrolled in {{ selectedCourseId }}</caption>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Student ID</th>
            <th scope="col">Phone</th>
            <th scope="col">ZIP</th>
            <th scope="col"><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="e in roster" :key="e._id">
            <td data-label="Name">{{ e.student.name }}</td>
            <td data-label="Student ID">{{ e.student.studentId }}</td>
            <td data-label="Phone">{{ e.student.phone }}</td>
            <td data-label="ZIP">{{ e.student.zip }}</td>
            <td class="actions">
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                :disabled="droppingId === e._id"
                :aria-label="`Remove ${e.student.name} from course`"
                @click="drop(e)"
              >
                Unenroll
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>
</template>

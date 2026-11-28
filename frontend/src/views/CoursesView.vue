<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import BaseCard from '../components/BaseCard.vue';
import CourseForm from '../components/CourseForm.vue';
import CourseTable from '../components/CourseTable.vue';
import StatusMessage from '../components/StatusMessage.vue';
import { useCourseStore } from '../stores/courses';
import { useDeleteAction } from '../composables/useDeleteAction';

const router = useRouter();
const courseStore = useCourseStore();
const { sortedCourses, loading, error, count, loaded } = storeToRefs(courseStore);
const { deletingId, runDelete } = useDeleteAction();

onMounted(() => courseStore.fetchCourses());

function deleteCourse(course) {
  runDelete({
    id: course.courseId,
    confirmText: `Delete course ${course.courseId} – ${course.name}? All enrollments in this course will also be removed.`,
    action: () => courseStore.deleteCourse(course.courseId),
  });
}

function viewRoster(course) {
  router.push({ name: 'enrollments', query: { course: course.courseId } });
}
</script>

<template>
  <div class="page">
    <div class="page-head">
      <h1>Courses</h1>
      <p class="muted">Add, list and delete courses.</p>
    </div>

    <BaseCard title="Add a Course" subtitle="Course IDs must be unique (stored in upper case).">
      <CourseForm />
    </BaseCard>

    <BaseCard title="All Courses" :subtitle="loaded ? `${count} course(s)` : ''">
      <template #actions>
        <button class="btn btn-ghost btn-sm" type="button" :disabled="loading" @click="courseStore.fetchCourses()">
          Refresh
        </button>
      </template>
      <StatusMessage v-if="loading" type="loading" message="Loading courses…" />
      <StatusMessage v-else-if="error" type="error" :message="error" />
      <StatusMessage v-else-if="sortedCourses.length === 0" type="empty" message="No courses yet. Add one above." />
      <CourseTable v-else :courses="sortedCourses" :deleting-id="deletingId" @delete="deleteCourse" @roster="viewRoster" />
    </BaseCard>
  </div>
</template>

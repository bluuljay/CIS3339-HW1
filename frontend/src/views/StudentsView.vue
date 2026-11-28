<script setup>
import { ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import BaseCard from '../components/BaseCard.vue';
import StudentForm from '../components/StudentForm.vue';
import StudentSearch from '../components/StudentSearch.vue';
import StudentTable from '../components/StudentTable.vue';
import StatusMessage from '../components/StatusMessage.vue';
import { useStudentStore } from '../stores/students';
import { useDeleteAction } from '../composables/useDeleteAction';

const studentStore = useStudentStore();
const { sortedStudents, loading, error, count, loaded } = storeToRefs(studentStore);
const { deletingId, runDelete } = useDeleteAction();

const search = ref(null); // { term, results } | null

onMounted(() => studentStore.fetchStudents());

function onResults(payload) {
  search.value = payload;
}

function deleteStudent(student) {
  runDelete({
    id: student.studentId,
    confirmText: `Delete student ${student.name} (ID ${student.studentId})? Their enrollments will also be removed.`,
    action: () => studentStore.deleteStudent(student.studentId),
    onDone: () => {
      if (search.value) {
        search.value.results = search.value.results.filter((s) => s.studentId !== student.studentId);
      }
    },
  });
}
</script>

<template>
  <div class="page">
    <div class="page-head">
      <h1>Students</h1>
      <p class="muted">Add, search, view and delete student records.</p>
    </div>

    <div class="grid-2">
      <BaseCard title="Add a Student" subtitle="All fields are required. Student IDs must be unique.">
        <StudentForm />
      </BaseCard>

      <BaseCard title="Search for a Student">
        <StudentSearch @results="onResults" />
        <template v-if="search">
          <StatusMessage
            v-if="search.results.length === 0"
            type="empty"
            :message="`No student found matching “${search.term}”.`"
          />
          <template v-else>
            <p class="muted result-count">{{ search.results.length }} result(s) for “{{ search.term }}”</p>
            <StudentTable
              :students="search.results"
              caption="Search results"
              :deleting-id="deletingId"
              @delete="deleteStudent"
            />
          </template>
        </template>
      </BaseCard>
    </div>

    <BaseCard title="All Students" :subtitle="loaded ? `${count} student(s) on record` : ''">
      <template #actions>
        <button class="btn btn-ghost btn-sm" type="button" :disabled="loading" @click="studentStore.fetchStudents()">
          Refresh
        </button>
      </template>
      <StatusMessage v-if="loading" type="loading" message="Loading students…" />
      <StatusMessage v-else-if="error" type="error" :message="error" />
      <StatusMessage v-else-if="sortedStudents.length === 0" type="empty" message="No students yet. Add one above." />
      <StudentTable
        v-else
        :students="sortedStudents"
        caption="All students"
        :deleting-id="deletingId"
        @delete="deleteStudent"
      />
    </BaseCard>
  </div>
</template>

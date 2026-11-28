import { ref } from 'vue';
import { useNotificationStore } from '../stores/notifications';
import { useEnrollmentStore } from '../stores/enrollments';

// Shared confirm -> delete -> notify flow used by the student and course views
export function useDeleteAction() {
  const deletingId = ref('');
  const notifications = useNotificationStore();
  const enrollmentStore = useEnrollmentStore();

  async function runDelete({ id, confirmText, action, onDone }) {
    if (!window.confirm(confirmText)) return false;
    deletingId.value = id;
    try {
      const result = await action();
      notifications.success(result.message);
      enrollmentStore.reset(); // roster may contain removed enrollments
      onDone?.();
      return true;
    } catch (err) {
      notifications.error(err.message);
      return false;
    } finally {
      deletingId.value = '';
    }
  }

  return { deletingId, runDelete };
}

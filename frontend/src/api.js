// Small wrapper around fetch that always returns parsed JSON or throws a readable Error
const BASE_URL = '/api';

export async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Make sure the backend is running.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  getStudents: (search = '') =>
    request(`/students${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  addStudent: (student) => request('/students', { method: 'POST', body: student }),
  deleteStudent: (studentId) =>
    request(`/students/${encodeURIComponent(studentId)}`, { method: 'DELETE' }),

  getCourses: () => request('/courses'),
  addCourse: (course) => request('/courses', { method: 'POST', body: course }),
  deleteCourse: (courseId) =>
    request(`/courses/${encodeURIComponent(courseId)}`, { method: 'DELETE' }),

  getRoster: (courseId) => request(`/enrollments?courseId=${encodeURIComponent(courseId)}`),
  enroll: (studentId, courseId) =>
    request('/enrollments', { method: 'POST', body: { studentId, courseId } }),
  dropEnrollment: (id) => request(`/enrollments/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

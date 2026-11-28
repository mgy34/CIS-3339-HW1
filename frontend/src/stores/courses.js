import { defineStore } from 'pinia';
import { ref } from 'vue';
import { request } from '../api.js';

export const useCourseStore = defineStore('courses', () => {
    const courses = ref([]);

    async function loadCourses() {
        courses.value = await request('/courses');
    }

    async function addCourse(form) {
        const course = await request('/courses', 'POST', form);
        courses.value.push(course);
    }

    async function deleteCourse(id) {
        await request('/courses/' + id, 'DELETE');
        courses.value = courses.value.filter(course => course._id !== id);
    }

    return { courses, loadCourses, addCourse, deleteCourse };
});

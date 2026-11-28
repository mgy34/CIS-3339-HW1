import { defineStore } from 'pinia';
import { ref } from 'vue';
import { request } from '../api.js';

export const useStudentStore = defineStore('students', () => {
    const students = ref([]);

    async function loadStudents() {
        students.value = await request('/students');
    }

    async function searchStudents(name) {
        return await request('/students?name=' + encodeURIComponent(name));
    }

    async function addStudent(form) {
        const student = await request('/students', 'POST', form);
        students.value.push(student);
        return student;
    }

    async function deleteStudent(id) {
        await request('/students/' + id, 'DELETE');
        students.value = students.value.filter(student => student._id !== id);
    }

    return { students, loadStudents, searchStudents, addStudent, deleteStudent };
});

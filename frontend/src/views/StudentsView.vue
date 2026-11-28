<script setup>
import { ref, reactive } from 'vue';
import { useStudentStore } from '../stores/students.js';
import StudentTable from '../components/StudentTable.vue';
import StatusMessage from '../components/StatusMessage.vue';

const studentStore = useStudentStore();
const searchName = ref('');
const lastSearch = ref('');
const results = ref([]);
const searched = ref(false);
const form = reactive({ name: '', id: '', phone: '', zip: '' });
const message = ref('');
const error = ref('');
const busy = ref(false);

async function searchStudent() {
    busy.value = true;
    message.value = '';
    error.value = '';
    results.value = [];
    searched.value = false;
    try {
        lastSearch.value = searchName.value.trim();
        results.value = await studentStore.searchStudents(lastSearch.value);
        searched.value = true;
    } catch (err) {
        error.value = err.message;
    } finally {
        busy.value = false;
    }
}

async function addStudent() {
    busy.value = true;
    message.value = '';
    error.value = '';
    try {
        const student = await studentStore.addStudent(form);
        message.value = 'Student added successfully.';
        if (searched.value && student.name === lastSearch.value) {
            results.value.push(student);
        }
        form.name = '';
        form.id = '';
        form.phone = '';
        form.zip = '';
    } catch (err) {
        error.value = err.message;
    } finally {
        busy.value = false;
    }
}

async function deleteStudent(student) {
    if (!window.confirm('Delete student ' + student.name + ' (' + student.id + ')?')) return;
    busy.value = true;
    message.value = '';
    error.value = '';
    try {
        await studentStore.deleteStudent(student._id);
        results.value = results.value.filter(item => item._id !== student._id);
        message.value = 'Student deleted successfully.';
    } catch (err) {
        error.value = err.message;
    } finally {
        busy.value = false;
    }
}
</script>

<template>
    <section>
        <h1>Search for a Student</h1>
        <form @submit.prevent="searchStudent">
            <fieldset :disabled="busy">
                <div class="form-row">
                    <label for="studentName">Student Name:</label>
                    <input id="studentName" v-model.trim="searchName" type="text" required>
                    <button type="submit">Search</button>
                </div>
            </fieldset>
        </form>
    </section>

    <section>
        <h1>Add a Student</h1>
        <form @submit.prevent="addStudent">
            <fieldset :disabled="busy">
                <div class="form-row">
                    <label for="addName">Name:</label>
                    <input id="addName" v-model.trim="form.name" type="text" required>
                </div>
                <div class="form-row">
                    <label for="addId">ID:</label>
                    <input id="addId" v-model.trim="form.id" type="text" inputmode="numeric"
                        pattern="[0-9]+" title="Enter a numeric student ID" required>
                </div>
                <div class="form-row">
                    <label for="addPhone">Phone:</label>
                    <input id="addPhone" v-model.trim="form.phone" type="tel" required>
                </div>
                <div class="form-row">
                    <label for="addZip">Zip:</label>
                    <input id="addZip" v-model.trim="form.zip" type="text" required>
                </div>
                <button type="submit">Add Student</button>
            </fieldset>
        </form>
    </section>

    <StatusMessage :message="message" :error="error" :loading="busy" />
    <section aria-labelledby="results-heading">
        <h2 id="results-heading">Result:</h2>
        <StudentTable :students="results" :show-delete="true" :busy="busy" @delete="deleteStudent" />
        <p v-if="!busy && searched && results.length === 0">No students found.</p>
        <p v-else-if="!busy && !searched && !error">Search by student name to display a result.</p>
    </section>
</template>

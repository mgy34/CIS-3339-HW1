<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useCourseStore } from '../stores/courses.js';
import StatusMessage from '../components/StatusMessage.vue';

const courseStore = useCourseStore();
const form = reactive({ courseId: '', name: '' });
const message = ref('');
const error = ref('');
const busy = ref(false);

async function listCourses() {
    busy.value = true;
    message.value = '';
    error.value = '';
    try {
        await courseStore.loadCourses();
    } catch (err) {
        error.value = err.message;
    } finally {
        busy.value = false;
    }
}

async function addCourse() {
    busy.value = true;
    message.value = '';
    error.value = '';
    try {
        await courseStore.addCourse(form);
        message.value = 'Course added successfully.';
        form.courseId = '';
        form.name = '';
    } catch (err) {
        error.value = err.message;
    } finally {
        busy.value = false;
    }
}

async function deleteCourse(course) {
    if (!window.confirm('Delete course ' + course.courseId + '?')) return;
    busy.value = true;
    message.value = '';
    error.value = '';
    try {
        await courseStore.deleteCourse(course._id);
        message.value = 'Course deleted successfully.';
    } catch (err) {
        error.value = err.message;
    } finally {
        busy.value = false;
    }
}

onMounted(listCourses);
</script>

<template>
    <section>
        <h1>Add a Course</h1>
        <form @submit.prevent="addCourse">
            <fieldset :disabled="busy">
                <div class="form-row">
                    <label for="courseId">Class ID:</label>
                    <input id="courseId" v-model.trim="form.courseId" type="text" required>
                </div>
                <div class="form-row">
                    <label for="courseName">Class Name:</label>
                    <input id="courseName" v-model.trim="form.name" type="text" required>
                </div>
                <button type="submit">Add Course</button>
            </fieldset>
        </form>
    </section>

    <StatusMessage :message="message" :error="error" :loading="busy" />
    <section>
        <h1>Courses List</h1>
        <button type="button" :disabled="busy" @click="listCourses">List Courses</button>
        <div class="table-scroll">
            <table>
                <thead>
                    <tr>
                        <th scope="col">Class ID</th>
                        <th scope="col">Class Name</th>
                        <th scope="col">Action</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="course in courseStore.courses" :key="course._id">
                        <td>{{ course.courseId }}</td>
                        <td>{{ course.name }}</td>
                        <td>
                            <button type="button" :disabled="busy"
                                :aria-label="'Delete course ' + course.courseId"
                                @click="deleteCourse(course)">Delete</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p v-if="!busy && !error && courseStore.courses.length === 0">No courses have been added.</p>
    </section>
</template>

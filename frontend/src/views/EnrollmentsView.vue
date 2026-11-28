<script setup>
import { ref, computed, onMounted } from 'vue';
import { useStudentStore } from '../stores/students.js';
import { useCourseStore } from '../stores/courses.js';
import { request } from '../api.js';
import CourseSelect from '../components/CourseSelect.vue';
import StudentTable from '../components/StudentTable.vue';
import StatusMessage from '../components/StatusMessage.vue';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const studentId = ref('');
const courseId = ref('');
const rosterCourseId = ref('');
const roster = ref([]);
const rosterLoaded = ref(false);
const message = ref('');
const error = ref('');
const busy = ref(false);

const canEnroll = computed(() => studentStore.students.length > 0 && courseStore.courses.length > 0);

async function loadChoices() {
    busy.value = true;
    error.value = '';
    try {
        await studentStore.loadStudents();
        await courseStore.loadCourses();
    } catch (err) {
        error.value = err.message;
    } finally {
        busy.value = false;
    }
}

async function enrollStudent() {
    busy.value = true;
    message.value = '';
    error.value = '';
    try {
        await request('/enrollments', 'POST', {
            studentId: studentId.value,
            courseId: courseId.value
        });
        message.value = 'Student enrolled successfully.';
        // Refresh the displayed roster if this is the same course.
        if (rosterLoaded.value && rosterCourseId.value === courseId.value) {
            roster.value = await request('/enrollments/course/' + rosterCourseId.value);
        }
    } catch (err) {
        error.value = err.message;
    } finally {
        busy.value = false;
    }
}

function clearRoster() {
    roster.value = [];
    rosterLoaded.value = false;
}

async function listStudents() {
    busy.value = true;
    message.value = '';
    error.value = '';
    clearRoster();
    try {
        roster.value = await request('/enrollments/course/' + rosterCourseId.value);
        rosterLoaded.value = true;
    } catch (err) {
        error.value = err.message;
    } finally {
        busy.value = false;
    }
}

onMounted(loadChoices);
</script>

<template>
    <section>
        <h1>Enroll Student in Course</h1>
        <form @submit.prevent="enrollStudent">
            <fieldset :disabled="busy || !canEnroll">
                <div class="form-row">
                    <label for="studentSelect">Select Student:</label>
                    <select id="studentSelect" v-model="studentId" required>
                        <option value="" disabled>-- Select Student --</option>
                        <option v-for="student in studentStore.students" :key="student._id" :value="student._id">
                            {{ student.name }} ({{ student.id }})
                        </option>
                    </select>
                </div>
                <div class="form-row">
                    <label for="courseSelect">Select Course:</label>
                    <CourseSelect id="courseSelect" v-model="courseId" :courses="courseStore.courses" />
                </div>
                <button type="submit">Enroll Student</button>
            </fieldset>
        </form>
        <p v-if="!busy && !error && !canEnroll">Add at least one student and one course before enrolling.</p>
    </section>

    <StatusMessage :message="message" :error="error" :loading="busy" />
    <section>
        <h1>Students in Course</h1>
        <form @submit.prevent="listStudents">
            <fieldset :disabled="busy || courseStore.courses.length === 0">
                <div class="form-row">
                    <label for="rosterCourse">Select Course:</label>
                    <CourseSelect id="rosterCourse" v-model="rosterCourseId" :courses="courseStore.courses"
                        @update:model-value="clearRoster" />
                    <button type="submit">List Students</button>
                </div>
            </fieldset>
        </form>
        <StudentTable :students="roster" />
        <p v-if="!busy && rosterLoaded && roster.length === 0">No students are enrolled in this course.</p>
        <p v-else-if="!busy && !rosterLoaded && !error">Select a course to see its students.</p>
    </section>
</template>

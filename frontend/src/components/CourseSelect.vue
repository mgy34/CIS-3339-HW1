<script setup>
defineProps({
    id: { type: String, required: true },
    modelValue: { type: String, required: true },
    courses: { type: Array, required: true },
    disabled: Boolean
});
defineEmits(['update:modelValue']);
</script>

<template>
    <select :id="id" :value="modelValue" :disabled="disabled" required
        @change="$emit('update:modelValue', $event.target.value)">
        <option value="" disabled>-- Select Course --</option>
        <option v-for="course in courses" :key="course._id" :value="course._id">
            {{ course.name }} ({{ course.courseId }})
        </option>
    </select>
</template>

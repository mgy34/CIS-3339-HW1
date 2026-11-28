<script setup>
defineProps({
    message: String,
    error: String,
    loading: Boolean
});
</script>

<template>
    <div class="feedback">
        <p v-if="loading" role="status">Loading...</p>
        <p v-if="message" class="success" role="status">{{ message }}</p>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
    </div>
</template>

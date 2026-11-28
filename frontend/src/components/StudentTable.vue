<script setup>
defineProps({
    students: { type: Array, required: true },
    showDelete: Boolean,
    busy: Boolean
});
defineEmits(['delete']);
</script>

<template>
    <div class="table-scroll">
        <table>
            <thead>
                <tr>
                    <th scope="col">Name</th>
                    <th scope="col">ID</th>
                    <th scope="col">Phone</th>
                    <th scope="col">Zip</th>
                    <th v-if="showDelete" scope="col">Action</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="student in students" :key="student._id">
                    <td>{{ student.name }}</td>
                    <td>{{ student.id }}</td>
                    <td>{{ student.phone }}</td>
                    <td>{{ student.zip }}</td>
                    <td v-if="showDelete">
                        <button type="button" :disabled="busy"
                            :aria-label="'Delete student ' + student.name + ' (' + student.id + ')'"
                            @click="$emit('delete', student)">Delete</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

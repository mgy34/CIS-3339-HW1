<template>
    <nav aria-label="Main navigation">
        <RouterLink to="/students">Students</RouterLink>
        <span aria-hidden="true"> | </span>
        <RouterLink to="/courses">Courses</RouterLink>
        <span aria-hidden="true"> | </span>
        <RouterLink to="/enrollments">Enrollments</RouterLink>
    </nav>
    <main>
        <RouterView />
    </main>
</template>

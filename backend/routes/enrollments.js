const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const router = express.Router();

router.post('/', async (req, res) => {
    const { studentId, courseId } = req.body || {};
    if (!studentId || !courseId) {
        return res.status(400).json({ error: 'Select a student and a course.' });
    }
    const student = await Student.findById(studentId);
    const course = await Course.findById(courseId);
    if (!student || !course) {
        return res.status(404).json({ error: 'Student or course not found.' });
    }
    const enrollment = await Enrollment.create({
        student: student._id,
        course: course._id
    });
    res.status(201).json(enrollment);
});

// Return the students enrolled in the selected course.
router.get('/course/:id', async (req, res) => {
    const course = await Course.findById(req.params.id);
    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }
    const enrollments = await Enrollment.find({ course: course._id }).populate('student');
    const students = enrollments.map(enrollment => enrollment.student).filter(Boolean);
    res.json(students);
});

module.exports = router;

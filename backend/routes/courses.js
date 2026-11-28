const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const router = express.Router();

router.get('/', async (req, res) => {
    const courses = await Course.find().sort({ courseId: 1 });
    res.json(courses);
});

router.post('/', async (req, res) => {
    const { courseId, name } = req.body || {};
    const course = await Course.create({ courseId, name });
    res.status(201).json(course);
});

router.delete('/:id', async (req, res) => {
    const course = await Course.findById(req.params.id);
    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }
    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();
    res.json({ message: 'Course deleted successfully.' });
});

module.exports = router;

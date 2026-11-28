const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const router = express.Router();

// List all students, or search by name when a name is provided.
router.get('/', async (req, res) => {
    const name = req.query.name;
    if (name !== undefined) {
        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ error: 'Student name is required.' });
        }
        const students = await Student.find({ name: name.trim() }).sort({ id: 1 });
        return res.json(students);
    }
    const students = await Student.find().sort({ name: 1, id: 1 });
    res.json(students);
});

router.post('/', async (req, res) => {
    const { name, id, phone, zip } = req.body || {};
    const student = await Student.create({ name, id, phone, zip });
    res.status(201).json(student);
});

// Delete by MongoDB ID so students with the same name are not confused.
router.delete('/:id', async (req, res) => {
    const student = await Student.findById(req.params.id);
    if (!student) {
        return res.status(404).json({ error: 'Student not found.' });
    }
    await Enrollment.deleteMany({ student: student._id });
    await student.deleteOne();
    res.json({ message: 'Student deleted successfully.' });
});

module.exports = router;

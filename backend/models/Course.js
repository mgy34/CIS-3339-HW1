const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    courseId: { type: String, required: true, trim: true, uppercase: true, unique: true },
    name: { type: String, required: true, trim: true }
}, { versionKey: false });

module.exports = mongoose.model('Course', courseSchema);

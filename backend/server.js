const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

const app = express();
app.use(express.json());

app.use('/api/students', require('./routes/students'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/enrollments', require('./routes/enrollments'));

app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve the Vue production build, including direct visits to routed pages.
const distPath = path.join(__dirname, '../frontend/dist');
const indexPath = path.join(distPath, 'index.html');
app.use(express.static(distPath));
app.get(['/', '/students', '/courses', '/enrollments'], (req, res) => {
    if (!fs.existsSync(indexPath)) {
        return res.status(503).send('Run npm run build before opening the production application.');
    }
    res.sendFile(indexPath);
});

app.use((req, res) => {
    res.status(404).json({ error: 'Page not found.' });
});

// Express 5 sends rejected async route handlers to this error handler.
app.use((error, req, res, next) => {
    if (error.code === 11000) {
        const fields = error.keyPattern || {};
        let message = 'This record already exists.';
        if (fields.id) message = 'A student with this ID already exists.';
        if (fields.courseId) message = 'A course with this ID already exists.';
        if (fields.student && fields.course) message = 'This student is already enrolled in this course.';
        return res.status(409).json({ error: message });
    }
    if (error.name === 'ValidationError') {
        return res.status(400).json({ error: 'Check that all required fields contain valid values.' });
    }
    if (error.name === 'CastError' || error.status === 400) {
        return res.status(400).json({ error: 'Invalid request or record ID.' });
    }
    console.error(error.message);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is missing from backend/.env');
        }
        await mongoose.connect(process.env.MONGODB_URI, {
            autoCreate: true,
            autoIndex: true,
            serverSelectionTimeoutMS: 5000
        });
        // Wait for all three collections and their indexes to be ready.
        await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
        console.log('Connected to MongoDB.');
        const port = process.env.PORT || 3000;
        app.listen(port, () => {
            console.log(`Server is running on http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Unable to start the server:', error.message);
        console.error('Check that local MongoDB is running and backend/.env is correct.');
        process.exit(1);
    }
}

startServer();

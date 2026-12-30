const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, 'Student name is required']
    },

    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true
    },

    age: {
        type: Number,
        required: [true, 'Age is required'],
        min: [18, 'Age must be at least 18']
    },

    course: {
        type: String,
        required: [true, 'Course is required']
    },

    enrollmentDate: {
        type: Date,
        default: Date.now
    }

});

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
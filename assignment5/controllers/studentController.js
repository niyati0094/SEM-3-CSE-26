const mongoose = require('mongoose');
const Student = require('../models/Student');

// 1. Add New Student (POST)
exports.createStudent = async (req, res) => {
    try {
        const { name, email, age, course } = req.body;

        const student = await Student.create({
            name,
            email,
            age,
            course
        });

        res.status(201).json({
            success: true,
            message: 'Student added successfully',
            data: student
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
};


// 2. Get All Students (GET)
exports.getAllStudents = async (req, res) => {
    try {
        const filter = {};

        if (req.query.minAge !== undefined) {
            const minAge = Number(req.query.minAge);

            if (!Number.isFinite(minAge) || minAge < 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid minAge value'
                });
            }

            filter.age = { $gte: minAge };
        }

        const students = await Student.find(filter);

        res.status(200).json({
            success: true,
            count: students.length,
            data: students
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. Get Student By ID (GET)
exports.getStudentById = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Student ID'
            });
        }

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.status(200).json({
            success: true,
            data: student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 4. Update Student (PUT)
exports.updateStudent = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Student ID'
            });
        }

        const allowedFields = [
            'name',
            'email',
            'age',
            'course'
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide details to update'
            });
        }

        const student = await Student.findByIdAndUpdate(
            id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Student updated successfully',
            data: student
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 5. Delete Student (DELETE)
exports.deleteStudent = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Student ID'
            });
        }

        const student = await Student.findByIdAndDelete(id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Student deleted successfully',
            data: student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
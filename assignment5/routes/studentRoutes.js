const express = require('express');

const router = express.Router();

const {
    createStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent
} = require('../controllers/studentController');

// POST - Add Student
router.post('/', createStudent);

// GET - Get All Students
router.get('/', getAllStudents);

// GET - Get Student By ID
router.get('/:id', getStudentById);

// PUT - Update Student
router.put('/:id', updateStudent);

// DELETE - Delete Student
router.delete('/:id', deleteStudent);

module.exports = router;
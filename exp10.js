const express = require('express');
const mongoose = require('mongoose');

const app = express();

app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/studentDB')
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Student Schema
const studentSchema = new mongoose.Schema({
    name: String,
    age: Number,
    course: String
});

const Student = mongoose.model('Student', studentSchema);

// POST - Add Student
app.post('/students', async (req, res) => {
    const student = await Student.create(req.body);
    res.json(student);
});

// GET - Retrieve Students
app.get('/students', async (req, res) => {
    const students = await Student.find();
    res.json(students);
});

// PUT - Update Student
app.put('/students/:id', async (req, res) => {
    const student = await Student.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );
    res.json(student);
});

// DELETE - Delete Student
app.delete('/students/:id', async (req, res) => {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student Deleted" });
});

// Start Server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
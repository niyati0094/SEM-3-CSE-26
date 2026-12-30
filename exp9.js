const { MongoClient } = require('mongodb');

const url = 'mongodb://127.0.0.1:27017';

async function main() {
    const client = new MongoClient(url);

    await client.connect();

    const db = client.db('studentDB');
    const students = db.collection('students');

    // Insert 5 students
    await students.insertMany([
        { name: "Priyanshi", age: 21, course: "CSE" },
        { name: "Rahul", age: 22, course: "IT" },
        { name: "Aman", age: 19, course: "CSE" },
        { name: "Neha", age: 23, course: "ECE" },
        { name: "Riya", age: 20, course: "CSE" }
    ]);

    console.log("5 Students Inserted");

    // Find students older than 20
    const result = await students.find({ age: { $gt: 20 } }).toArray();
    console.log("Students older than 20:", result);

    // Update student age
    await students.updateOne(
        { name: "Priyanshi" },
        { $set: { age: 22 } }
    );

    console.log("Student Updated");

    // Delete one student
    await students.deleteOne({ name: "Aman" });

    console.log("Student Deleted");

    await client.close();
}

main().catch(console.error);
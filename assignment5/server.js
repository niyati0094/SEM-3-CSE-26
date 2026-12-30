const express = require('express');
const dotenv = require('dotenv');

const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

dotenv.config();

const app = express();

// Middleware
app.use(express.json());

// Home Route
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Welcome to Student Records REST API'
    });
});

// Student Routes
app.use('/students', studentRoutes);

// Invalid Route Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API Route Not Found'
    });
});

// Start Server after Database Connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log('================================');
            console.log('Student Records API Started');
            console.log(`Server URL: http://localhost:${PORT}`);
            console.log(`Port: ${PORT}`);
            console.log('================================');
        });

    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exit(1);
    }
};

startServer();
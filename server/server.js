require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');

const app = express();

// Init Premium Middleware
app.use(helmet()); // Secure HTTP headers
app.use(compression()); // GZIP compression for faster responses
app.use(express.json()); // Allows parsing JSON bodies
app.use(cors());         // Enables Cross-Origin Resource Sharing

// Connect Database
const connectDB = async () => {
    try {
        let uri = process.env.MONGO_URI;
        if (uri.includes('127.0.0.1') || uri.includes('localhost')) {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            uri = mongoServer.getUri();
            console.log('Using In-Memory MongoDB for local testing without setup!');
        }
        await mongoose.connect(uri);
        console.log('MongoDB Connected...');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};
connectDB();

// Define Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/analytics', require('./routes/analytics')); // Databricks/AWS Data Pipeline Route
app.use('/api/ai', require('./routes/ai')); // Agentic AI & ML Models

// Centralized error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke! Server Error');
});

// Initialize Databricks/AWS Nightly ETL Cron Job
const startETLJob = require('./jobs/databricksExport');
startETLJob();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));

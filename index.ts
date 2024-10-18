import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db'
import rootRouter from './routes';
import socketServer from './socket';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// Start server
const startServer = async () => {
    // Connect to MongoDB
    await connectDB();

    const server = await app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });

    socketServer(server);
};

startServer();

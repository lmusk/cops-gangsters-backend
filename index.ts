import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors'
import connectDB from './config/db'
import rootRouter from './routes';
import socketServer from './socket';
import TelegramBot from "node-telegram-bot-api";
import { Bot } from './telegram';
const { PublicKey } = require('@solana/web3.js');
const PROGRAM_ID = new PublicKey("7jU55vBtmj3gESGpRw2tnQnFQNmtBTTM7wVzCVEEh7F");

console.log(PROGRAM_ID);

dotenv.config();
const telegramToken = process.env.TELEGRAM_TOKEN || '';
const bot = new TelegramBot(telegramToken, { polling: true });

Bot(bot);

const app = express();
app.use(cors())

// Middleware
app.use(express.json());
app.use(rootRouter);

// Start server
const startServer = async () => {
    // Connect to MongoDB
    await connectDB();

    const PORT = process.env.PORT || 5000;

    const server = await app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });

    socketServer(server);
};

startServer();
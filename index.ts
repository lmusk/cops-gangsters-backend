import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db";
import rootRouter from "./routes";
import socketServer from "./socket";
import TelegramBot from "node-telegram-bot-api";
import { Bot } from "./telegram";
import { Tiktok } from "./tiktok";
import { HandleDeposit } from "./blockchain/handleDeposit";

dotenv.config();
const telegramToken = process.env.TELEGRAM_TOKEN || "";
const bot = new TelegramBot(telegramToken, { polling: true });

// Tiktok();
Bot(bot);

const app = express();
app.use(cors({ origin: "*" }));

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

  HandleDeposit();
};

startServer();

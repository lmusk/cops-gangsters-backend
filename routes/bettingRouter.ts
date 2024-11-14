import express, { Request, Response } from 'express';
import { getLeaderBoard, getTimeData } from "../controllers/bettingCtrl";

const router = express.Router();

router.post('/get_betting_time', getTimeData);
router.get('/get_betting_time', getTimeData);
router.get('/get_leaderboard', getLeaderBoard);

export default router;


import express, { Request, Response } from 'express';
import authController from "../controllers/authCtrl";

const router = express.Router();

router.post('/register', authController.register);
router.post('/get-userinfo', authController.getUserInfo);

export default router;


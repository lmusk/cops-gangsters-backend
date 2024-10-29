import express, { Request, Response } from 'express';
import authController from "../controllers/authCtrl";

const router = express.Router();

router.post('/register', authController.register);
router.post('/register-tg', authController.registertg);
router.post('/get-userinfo', authController.getUserInfo);
router.post('/update-profile',authController.updateProfile);
router.post('/get-userinfo-tg', authController.getUserInfobyTGId);

export default router;
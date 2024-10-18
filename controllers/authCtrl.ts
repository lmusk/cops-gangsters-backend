
import { Request, Response } from 'express'
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { isEmpty, isValidString, isValidEmail } from '../validator/validator';
import { registerValidator } from '../validator/auth';


exports.register = async (req: Request, res: Response) => {
    try {
        const { username, email, phone_num, wallet_address } = req.body;

        const { isValid, errorMsg } = registerValidator(req.body);
        if (!isValid) return res.status(500).json({ status: 'error', errorMsg });

        const userExist = await User.findOne({ email });
        if (userExist) return res.status(400).json({ msg: 'User Exist' });

        await User.create({ ...req.body });
        res.send({ status: 'created', msg: 'User created successfully.' });

    } catch (error) {
        console.log("Register Error:", error);
        res.status(500).json({ msg: 'Interval server error.' });
    }
}
exports.login = async (req: Request, res: Response) => {
    const { wallet_address } = req.body;

    if (isEmpty(wallet_address)) return res.status(500).json({ status: 'error', msg: 'Wallet address is required' });

    const user = await User.findOne({ wallet_address });
    if (!user) return res.status(404).send({ msg: 'User Not Found.' });

    res.status(200).send({ data: user, msg: 'Login Success' });
}

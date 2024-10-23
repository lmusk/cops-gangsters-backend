import { Request, Response } from 'express';
import User from '../models/User';
import { isEmpty } from '../validator/root';
import { registerValidator } from '../validator/validator';


const authController = {
    getUserInfo: async (req: Request, res: Response) => {
        try {
            const { wallet_address } = req.body;

            if (isEmpty(wallet_address)) res.status(500).json('Wallet address is required.');
            else {
                const user = await User.findOne({ wallet_address });
                if (!user) res.status(404).send({ msg: 'User Not Found.' });
                else res.status(200).json({ data: user, msg: 'Login Success' });
            }

        } catch (error: any) {
            console.error(error?.message);
            res.status(500).json("Interval Server Error");
        }
    },
    register: async (req: Request, res: Response) => {
        try {
            const { wallet_address } = req.body;
            const { isValid, errorMsg } = registerValidator(req.body);

            if (!isValid) res.status(500).json({ status: 'error', errorMsg });
            else {
                const userExist = await User.findOne({ wallet_address });
                if (userExist) res.status(400).json({ msg: 'User Already Exist' });
                else {
                    await User.create({ ...req.body });
                    res.send({ status: 'created', msg: 'User created successfully.' });
                }
            }
        } catch (error) {
            console.log("Register Error:", error);
            res.status(500).json("Interval Server Error");
        }
    }
}

export default authController;
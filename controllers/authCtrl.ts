import { Request, Response } from 'express';
import User from '../models/User';
import { isEmpty, isValidEmail } from '../validator/root';
import { registerValidator } from '../validator/validator';
import { createSolanaWallet } from '../blockchain/createWallet';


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
    getUserInfobyTGId: async (req: Request, res: Response) => {
        try {
            const { username } = req.body;

            if (isEmpty(username)) res.status(500).json('User Name is required.');
            else {
                const user = await User.findOne({ username });
                if (!user) res.status(404).send({ msg: 'User Not Found.' });
                else res.status(200).json({ wallet_address: user.wallet_address, msg: 'Login Success' });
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
    },
    registertg: async (req: Request, res: Response) => {
        try {
            const { username, phone_num, email } = req.body;
            if (username === "" || !username) res.status(400).send({ message: "UserName is required" });
            console.log("Register TG:", username);
            if (email !== "" && !isValidEmail(email)) res.status(400).send({ message: "Email validation Error" });
            const userExist = await User.findOne({ username });
            if (userExist) res.status(400).json({ msg: 'User Already Exist' });
            else {
                const { publicKey, secretKey } = await createSolanaWallet();
                await User.create({
                    username,
                    phone_num,
                    email,
                    wallet_address: publicKey,
                    secret_address: secretKey,
                });
                res.send({ wallet_address: publicKey, message: 'User created successfully.' });
            }
        } catch (error) {
            console.log("Register Error:", error);
            res.status(500).send({ message: "Interval Server Error" });
        }
    },
    updateProfile: async (req: Request, res: Response) => {
        try {
            const { username, phone_num, email, facebook, instagram, twitter, tiktok } = req.body;
            if (username === "" || !username) res.status(400).send({ message: "UserName is required" });
            if (email !== "" && !isValidEmail(email)) res.status(400).send({ message: "Email validation Error" });
            await User.updateOne({ username }, {
                email,
                phone_num,
                facebook,
                instagram,
                twitter
            });
            res.status(200).json({ message: "Updated Successfully" });
        } catch (error: any) {
            console.log("Update Profile Error:", error.message);
            res.status(500).json({ messasge: "Interval Server Error." });
        }
    }
}

export default authController;
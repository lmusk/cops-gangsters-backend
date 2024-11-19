import { Request, Response } from 'express';
import HistoryMdl from '../models/History';
import LeaderModel from '../models/Leader'
import GameRound from '../models/GameRound';
import Config from '../models/Config';
import { isValidString, isValidNumber } from '../validator/root';
import { solBalance, tokenBalance } from '../blockchain';

export const getTimeData = async (req: Request, res: Response) => {
    try {
        const bettingData = await Config.findOne({});
        res.status(200).json(bettingData)
    } catch (err: any) {
        console.error(err?.message);
        res.status(500).json({ msg: 'Interval Server Error' });
    }
}

export const getLeaderBoard = async (req: Request, res: Response) => {
    try {
        const result = await LeaderModel.find().sort({ won_amount: -1 }).limit(10);
        res.status(200).json({ result });
    } catch (error) {
        res.status(500).json({ msg: 'Interval Server Error' });
    }
}

export const getBalances = async (req: Request, res: Response) => {
    try {
        const { wallet_address } = req.body;
        const sol_balance = await solBalance(wallet_address);
        const token_balance = await tokenBalance(wallet_address);
        res.status(200).json({ sol_balance, token_balance });
    } catch (error) {
        res.status(500).json({ msg: 'Interval Server Error' });
    }
}

export const saveUserBetHis = async (data: any) => {

    if (!isValidString(data.wallet_address)) data.wallet_address = 'No valid wallet address';
    if (!isValidString(data.user_name)) data.user_name = 'No valid user name';
    if (!isValidNumber(data.bet_amount)) data.bet_amount = 0;
    if (data.choice) data.choice = true; else data.choice = false;
    try {
        GameRound.findOne({}).sort({ createdAt: -1 }).then(async round => {
            HistoryMdl.findOne({ bet_round: round?._id }).then(isBetted => {
                if (!isBetted) {
                    HistoryMdl.create({ ...data, bet_round: round?._id });
                }
            });
        }).catch((err: any) => {
            console.log("Error: ", err)
        })
    } catch (error) {
        console.log('error founded: ', error)
        return { status: false, msg: 'Interval Server Error.' }
    }
}

export const saveLeaderBoard = async (user_name: string, wallet_address: string, bet_amount: number, won_amount: number, avatar_url: string) => {
    try {
        let existReader = await LeaderModel.findOne({ $or: [{ wallet_address }, { user_name }] });
        if (existReader) {
            existReader.bet_amount += bet_amount;
            existReader.won_amount += won_amount;
            existReader.save();
        } else {
            LeaderModel.create({ wallet_address, user_name, bet_amount, won_amount, avatar_url });
        }
        const user = await LeaderModel.findOne({ $or: [{ user_name }, { wallet_address }] });
        if (!user) return;

    } catch (error: any) {
        console.log("Update Bet History Error:", error.message);
    }
}

export const createNewGameRound = async () => {
    try {
        GameRound.create({});
        return true;
    } catch (error) {
        console.log('error founded: ', error)
        return { status: false, msg: 'Interval Server Error.' }
    }
}
export const updateGameRound = async (data: any) => {
    try {
        const finalDoc: any = await GameRound.findOne().sort({ createdAt: -1 });
        GameRound.updateOne(
            { _id: finalDoc?._id }, // Use the _id of the document you found
            { $set: { ...data } }
        )
        return true;
    } catch (error) {
        console.log('error founded: ', error)
        return { status: false, msg: 'Interval Server Error.' }
    }
}
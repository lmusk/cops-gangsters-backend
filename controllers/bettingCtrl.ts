import { Request, Response } from 'express';
import HistoryMdl from '../models/History';
import GameRound from '../models/GameRound';
import Config from '../models/Config';
import { isValidString, isValidNumber } from '../validator/root'

export const getTimeData = async (req: Request, res: Response) => {
    try {
        const bettingData = await Config.findOne({});
        res.status(200).json(bettingData)
    } catch (err: any) {
        console.error(err?.message);
        res.status(500).json('Interval Server Error');
    }
}

export const saveUserBetHis = async (data: any) => {
    // data = {wallet_address, choice, bet_amount};

    if (!isValidString(data.wallet_address)) data.wallet_address = 'No valid wallet address';
    if (!isValidString(data.user_name)) data.user_name = 'No valid user name';
    if (!isValidNumber(data.bet_amount)) data.bet_amount = 0;
    if (data.choice) data.choice = true; else data.choice = false;
    console.log(data, 'data')
    try {
        GameRound.findOne({}).sort({ createdAt: -1 }).then(round => {
            HistoryMdl.findOne({ bet_round: round?._id }).then(isBetted => {
                if (!isBetted) {
                    HistoryMdl.create({ ...data, bet_round: round?._id });
                }
            })
        }).catch((err: any) => {
            console.log("Error: ", err)
        })
    } catch (error) {
        console.log('error founded: ', error)
        return { status: false, msg: 'Interval Server Error.' }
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
import { Request, Response } from 'express';
import Config from '../models/Config';


export const addTime = async (req: Request, res: Response) => {
    try {

    } catch (err: any) {
        console.error(err?.message);
        res.status(500).json('Interval Server Error');
    }
}
export const getBettingData = async (req: Request, res: Response) => {
    try {
        const bettingData = await Config.find({});
        res.send(bettingData)
    } catch (err: any) {
        console.error(err?.message);
        res.status(500).json('Interval Server Error');
    }
}
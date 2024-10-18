import HistoryMdl from '../models/History';
import GameRound from '../models/GameRound';
export const saveUserBetHis = async (data: any) => {
    // data = {wallet_address, choice, betting_amount};
    try {
        HistoryMdl.create({ ...data });
        return true;
    } catch (error) {
        console.log('error founded: ', error)
        return { status: false, msg: 'Interval Server Error.' }
    }
}
export const createNewGameRound = async () => {
    try {
        GameRound.create({});
        console.log("   *   I have created new game around.")
        return true;
    } catch (error) {
        console.log('error founded: ', error)
        return { status: false, msg: 'Interval Server Error.' }
    }
}
export const updateGameRound = async (data: any) => {
    try {
        console.log('I have updated game around.')
        // const finalDoc: any = GameRound.findOne().sort({ createdAt: -1 });
        // GameRound.updateOne(
        //     { _id: finalDoc?._id }, // Use the _id of the document you found
        //     { $set: { ...data } }
        // )
        return true;
    } catch (error) {
        console.log('error founded: ', error)
        return { status: false, msg: 'Interval Server Error.' }
    }
}

export const checkResult = () => {
    
}
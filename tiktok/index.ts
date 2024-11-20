import { WebcastPushConnection } from "tiktok-live-connector";
import TiktokFollowedUser from "../models/tiktokFollowedUser";
import UserModel from "../models/User";
import { Airdrop } from "../blockchain/airdrop";


export const Tiktok = () => {
    console.log(process.env.TIKTOK_USERNAME);
    const tiktokConnection = new WebcastPushConnection(`${process.env.TIKTOK_USERNAME}`);
    tiktokConnection.connect().then(state => {
        console.log(`Connected to ${state.roomId}'s live`);
    }).catch(err => {
        console.log('Failed to connect tiktok:', err);
    });

    tiktokConnection.on('chat', async (data) => {
        console.log(`User:${data.nickname},Comment : ${data.comment}`);

        if (data.comment.toLowerCase().includes("follow")) {
            const result = await handleFollowEvent(data);
            if (result?.status) {
                tiktokConnection.sendMessage(result.message);
            }
        }
    })

    const handleFollowEvent = async (data: any) => {
        console.log(`${data.nickname} has followed the channel!`);
        const followedUser = await TiktokFollowedUser.findOne({ username: data.nickname });
        if (!followedUser) {
            const newUser = new TiktokFollowedUser({ username: data.nickname });
            await newUser.save();

            const user = await UserModel.findOne({ tiktok: data.nickname });
            if (user) {
                const tx = await Airdrop(user.wallet_address, 1000000);

                try {
                    TiktokFollowedUser.updateOne({ username: data.nickname }, { followed: true });
                    return { status: true, message: 'Airfropped Successfully. \n TX:', tx };
                } catch (error) {

                }
            } else {
                return { status: false, message: 'User Not Found.' };
            }
        }
        const userInfo = {
            nickname: data.nickname,
            userId: data.userId,
            timeStamp: new Date()
        };

        console.log('User Info:', userInfo);
    }
}
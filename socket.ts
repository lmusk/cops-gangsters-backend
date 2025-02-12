const socketio = require('socket.io');
import { Socket, Server } from "socket.io";
import {
    saveUserBetHis,
    createNewGameRound,
    updateGameRound,
    saveLeaderBoard
} from "./controllers/bettingCtrl";
import ConfigModel from "./models/Config";
import HistoryModel from "./models/History";
import { PlaceBetToContract } from "./blockchain/placebet";
import UserModel from "./models/User";
import { CheckWinnerInContract } from "./blockchain/checkResult";
import { PayoutToWinner } from "./blockchain/payoutToWinner";
import { Airdrop } from "./blockchain/airdrop";
import TelegramUserModel from "./models/TelegramUser";
import TwitterFollowedUser from "./models/TwitterFoolowedUser";

export let pledgeSockets: any = {};
let jackpotAmount = 0;
let onlineUsers: any = [];
let roundId: number = 0;
let flowedTime: number;
let wallet_addresses: any = {};
let roundPool: number = 0;
let copsAmount: number = 0;
let gangAmount: number = 0;
let bigWinuser = {
    userName: "",
    amount: 0
}

let userBetState: any = {};

let can_bet: Boolean = true;
let startTime: any = new Date();
let roundUpdateStatus: Boolean = true;

export default async (server: any) => {

    const io = socketio(server, {
        cors: { origin: "*", methods: ["GET", "POST"] }
    });

    let users: any = [];

    const timeData = await ConfigModel.findOne({});
    const betting_interval = timeData?.betting_interval || 0;

    io.on('connect', (socket: Socket) => {
        console.log("Connected ", socket.id);

        socket.on("connect_pledge", async (data) => {
            console.log("data:", data);
            pledgeSockets[data.wallet_address] = socket;
        })

        socket.on("join_bet_room", async (data) => {
            const { user_name } = data;
            flowedTime = Number(new Date()) - Number(startTime);
            onlineUsers++;
            userBetState[socket.id] = 'canbet';
            io.emit("bet_status", { users, flowedTime, can_bet, jackpotAmount, onlineUsers });
            const userInfo = await UserModel.findOne({ username: user_name });
            const telegram = await TelegramUserModel.findOne({ username: user_name });
            const twitter = await TwitterFollowedUser.findOne({ username: user_name });

            socket.emit("airdrop_info", { bettedNum: userInfo?.bettedNumber, telegramFollowed: telegram?.followed, twitterFollowed: twitter?.followed });
        })

        socket.on('place_bet', async (data: any) => {
            try {
                if (can_bet) {
                    const { user_name, wallet_address, choice, bet_amount } = data;
                    if (!wallet_addresses[wallet_address]) {
                        jackpotAmount += bet_amount * 2 / 100;
                        wallet_addresses[wallet_address] = user_name;
                        users.push({
                            user_name, choice, bet_amount
                        })
                        saveUserBetHis(data);
                        betStatusEmit();
                    }
                } else {
                    socket.emit("error", { message: "Bet round was finish. Please wait until start the next round!" });
                }
            } catch (error: any) {
                console.log("Place Bet Error:", error.message);
            }
        })

        socket.on('place_bet_tg', async (data: any) => {
            if (can_bet) {
                const { user_name, wallet_address, choice, bet_amount } = data;
                const user = await UserModel.findOne({ username: user_name });
                if (!user) {
                    socket.emit("error", { message: "User does not exist!" });
                } else {
                    if (!wallet_addresses[wallet_address] && userBetState[socket.id] === 'canbet') {
                        userBetState[socket.id] = 'pending';
                        const betState = await PlaceBetToContract(bet_amount, user);
                        console.log("Place a Bet state:", user.username, betState);
                        if (betState.status) {
                            roundPool += bet_amount;
                            if (choice) copsAmount += bet_amount;
                            else gangAmount += bet_amount;
                            jackpotAmount += bet_amount * 2 / 100;
                            wallet_addresses[wallet_address] = user_name;
                            users.push({
                                user_name, choice, bet_amount, wallet_address
                            });
                            socket.emit('betted', { user_name, choice, bet_amount, wallet_address });
                            saveUserBetHis(data);
                            betStatusEmit();
                            if (user.bettedNumber === 0) {
                                await Airdrop(user.wallet_address, 500);
                            }
                            if (user.bettedNumber === 999) {
                                await Airdrop(user.wallet_address, 5000);
                            }

                            await UserModel.updateOne({ username: user_name }, { $inc: { bettedNumber: 1 } });
                        } else {
                            socket.emit('error', { message: betState.message });
                        }
                        userBetState[socket.id] = 'canbet';
                    }
                }
            } else {
                socket.emit("error", { message: "Bet round was finish. Please wait until start the next round!" });
            }
        })

        socket.on('disconnect', () => {
            if (onlineUsers - 1 < 0) onlineUsers = 0;
            else onlineUsers--;
            console.log("Disconnected ", socket.id);
        })

    })

    const delay = (ms: number) => new Promise((resolve: any) => setTimeout(resolve, ms));
    const betStatusEmit = () => {
        flowedTime = Number(new Date()) - Number(startTime);
        io.emit('bet_status', { users, can_bet, flowedTime, jackpotAmount, onlineUsers });
    }

    const GameStart = async () => {
        roundId++;
        roundPool = 0;
        copsAmount = 0;
        gangAmount = 0;
        createNewGameRound();
        roundUpdateStatus = true;
        can_bet = true;
        startTime = new Date();

        betStatusEmit();
        await delay(betting_interval);

        startTime = new Date();
        can_bet = false;
        betStatusEmit();
        // let gameResult = await CheckWinnerInContract(roundId);
        // if (gameResult === undefined) {
        let gameResult = Math.random() < 0.5 ? false : true;
        // }
        let gangChoice = users.filter((user: any) => user.choice === false).length;
        let copsChoice = users.filter((user: any) => user.choice === true).length;

        let gasFee = 0.05;
        if (copsChoice === 0 && gangChoice > 0) {
            gameResult = false;
            gasFee = 0;
        } else if (copsChoice > 0 && gangChoice === 0) {
            gameResult = true;
            gasFee = 0;
        }
        for (let user of users) {
            const userInfo = await UserModel.findOne({ username: user.user_name });
            if (!userInfo) return;
            if (gameResult === user.choice) {
                let winAmount = gameResult ? roundPool * (1 - gasFee) / copsAmount * user.bet_amount : roundPool * (1 - gasFee) / gangAmount * user.bet_amount;
                if (gasFee === 0) {
                    jackpotAmount -= user.bet_amount * 2 / 100;
                }
                if (bigWinuser.amount < winAmount) {
                    bigWinuser.amount = winAmount;
                    bigWinuser.userName = user.user_name;
                } else {
                    bigWinuser.amount = 0;
                    bigWinuser.userName = '';
                }

                await PayoutToWinner(userInfo, winAmount);
                await saveLeaderBoard(user.user_name, user.wallet_address, user.bet_amount, winAmount, userInfo.avatar_url);
            }
        }
        // let gameResult = true;

        io.emit("bet_result", { winner: gameResult ? 1 : 0, bigWinUser: bigWinuser });

        users.splice(0, users.length);
        wallet_addresses = {};
        GameStart();
    };

    GameStart();
}

setInterval(async () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const randomHistory = await HistoryModel.aggregate([
        {
            $match: {
                createdAt: { $gte: oneWeekAgo }
            }
        },
        {
            $sample: { size: 1 }
        }
    ]);

    if (randomHistory) {
        await PayoutToWinner(randomHistory[0], jackpotAmount);

    }
    jackpotAmount = 0;
}, 7 * 24 * 60 * 60 * 1000);

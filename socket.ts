const socketio = require('socket.io');
import { Socket } from "socket.io";
import {
    saveUserBetHis,
    createNewGameRound,
    updateGameRound
} from "./controllers/bettingCtrl";
import ConfigModel from "./models/Config";
import HistoryModel from "./models/History";

let jackpotAmount = 0;

export default async (server: any) => {

    const io = socketio(server, {
        cors: { origin: "*", methods: ["GET", "POST"] }
    });

    let users: any = [];

    const timeData = await ConfigModel.findOne({});
    const betting_interval = timeData?.betting_interval || 0;
    const delay_interval = timeData?.delay_interval || 0;

    let flowedTime: number;
    let wallet_addresses: any = {};
    let can_bet: Boolean = true;
    let startTime: any = new Date();
    let currentTime: any = new Date();
    let roundUpdateStatus: Boolean = true;

    io.on('connect', (socket: Socket) => {
        console.log("Connected ", socket.id);
        socket.on("join_bet_room", () => {
            flowedTime = Number(new Date()) - Number(startTime);
            socket.emit("bet_status", { users, flowedTime, can_bet })
        })

        socket.on('place_bet', async (data: any) => {
            if (can_bet) {
                const { user_name, wallet_address, choice, bet_amount } = data;
                if (!wallet_addresses[wallet_address]) {
                    jackpotAmount += bet_amount;
                    wallet_addresses[wallet_address] = user_name;
                    users.push({
                        user_name, choice, bet_amount
                    })
                    saveUserBetHis(data);
                    betStatusEmit();
                }
            }
        })

        socket.on('place_bet_tg', async (data: any) => {
            if (can_bet) {
                const { user_name, wallet_address, choice, bet_amount } = data;
                if (!wallet_addresses[wallet_address]) {
                    jackpotAmount += bet_amount;
                    wallet_addresses[wallet_address] = user_name;
                    users.push({
                        user_name, choice, bet_amount
                    })
                    saveUserBetHis(data);
                    betStatusEmit();
                }
            }
        })

    })

    const delay = (ms: number) => new Promise((resolve: any) => setTimeout(resolve, ms));
    const betStatusEmit = () => {
        flowedTime = Number(new Date()) - Number(startTime);
        io.emit('bet_status', { users, can_bet, flowedTime, jackpotAmount })
    }

    const errorEmit = (error: any) => {
        io.emit('error', error)
    }

    const GameStart = async () => {

        createNewGameRound();
        roundUpdateStatus = true;
        can_bet = true;
        startTime = new Date();

        betStatusEmit();
        await delay(betting_interval);

        startTime = new Date();
        can_bet = false;
        betStatusEmit();

        while (currentTime - startTime < delay_interval) {
            if (roundUpdateStatus) {
                // const bettingData = await fetchBettingData();
                const bettingData = {
                    winner: 1
                };
                // await updateGameRound(bettingData);

            }
            currentTime = new Date();
            roundUpdateStatus = false;
        };

        io.emit("bet_result", { winner: 1 });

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
        // Match documents from the past week
        {
            $match: {
                createdAt: { $gte: oneWeekAgo }
            }
        },
        // Sample one random document
        {
            $sample: { size: 1 }
        }
    ]);
    jackpotAmount = 0;
}, 60 * 1000)
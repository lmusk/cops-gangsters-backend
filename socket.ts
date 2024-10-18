const socketio = require('socket.io');
import {
    saveUserBetHis,
    createNewGameRound,
    updateGameRound
} from "./controllers/bettingCtrl";

const fetchBettingData = () => ({});
export default (server: any) => {

    const io = socketio(server);
    let users: any = [];
    let bettingStatus: Boolean = true;
    let startTime: any = new Date();
    let currentTime: any = new Date();
    let roundUpdateStatus: Boolean = true;

    io.on('connect', (socket: any) => {
        socket.on('betting_start', async (data: any) => {
            const { wallet, choice, betting_amount } = data;
            users.push({ ...data });
            saveUserBetHis(data);
            socket.emit('betting_status', { users, bettingStatus, startTime })
            socket.broadcast.emit('betting_status', { users, bettingStatus, startTime });
        })
    })
    const GameStart = async () => {
        console.log('   -> Betting game was started now.');
        console.log('Game Start time: ', new Date().getSeconds())
        createNewGameRound();
        roundUpdateStatus = true;
        bettingStatus = true;
        startTime = new Date();

        console.log(1, ".   I have transformed users that he may bet.")
        // io.emit('betting_status', { users, bettingStatus, startTime })
        while (currentTime - startTime < 30000) {
            currentTime = new Date();
        }

        startTime = new Date();
        bettingStatus = false;
        console.log(2, ".   I have transformed users that he cant't bet because it's time to calculate result.")
        console.log('Game Waiting time: ', new Date().getSeconds())
        // io.emit('betting_status', { users, bettingStatus, startTime });
        while (currentTime - startTime < 5000) {
            if (roundUpdateStatus) {
                // const bettingData = await fetchBettingData();
                const bettingData = {};
                await updateGameRound(bettingData);
                // console.log('I have update game around with game result.');
            }
            currentTime = new Date();
            roundUpdateStatus = false;
        };
        console.log("   <-  Game was finished now.")
        users.splice(0, users.length);
        GameStart();
    };

    GameStart();
}
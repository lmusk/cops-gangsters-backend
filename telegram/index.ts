import TelegramBot, { CallbackQuery } from "node-telegram-bot-api";

import TelegramUserModel from "../models/TelegramUser";
import { isValidSolanaAddress } from "../utils";
import User from '../models/User';
import { Airdrop } from "../blockchain/airdrop";
import { createSolanaWallet } from "../blockchain/createWallet";
import { Withdraw } from "../blockchain/withdraw";
import { solBalance, tokenBalance } from "../blockchain";

export const Bot = async (bot: TelegramBot) => {
    bot.on('new_chat_members', async (msg) => {
        const chatId = msg.chat.id;  // Get the chat ID
        const newMembers = msg.new_chat_members; // Get the new members array
        if (!newMembers) return;
        newMembers.map(async (user) => {
            const isLogin = await TelegramUserModel.findOne({ username: user.username });
            if (isLogin) {
                bot.sendMessage(chatId, "Welcome back to the Crypto Betting Game! We're thrilled to have you with us again! 🎊");
            } else {
                await TelegramUserModel.create({ username: user.username });
                bot.sendMessage(chatId, "Welcome to our Crypto Betting Game! 🎉 To kick things off, please enter your wallet address. Make sure it matches the wallet address associated with your account to receive your airdrop tokens as rewards. Join the excitement, and may the odds be in your favor!");
                bot.once('message', async (msg) => {
                    const chatId = msg.chat.id;
                    if (isValidSolanaAddress(msg.text || '')) {
                        const valiedWallet = await User.findOne({ wallet_address: msg.text });
                        if (valiedWallet) {
                            const wallet = await TelegramUserModel.findOne({ username: msg.from?.username });
                            if (!wallet?.walletaddress) {
                                if (!msg.text) return;
                                const result = await TelegramUserModel.updateOne({ username: msg.from?.username }, { walletaddress: msg.text });
                                await Airdrop(msg.text);
                                bot.sendMessage(chatId, "Success! 🎉 Your wallet address has been validated, and your airdrop tokens have been sent. Check your wallet to see your rewards!");
                            } else {
                                bot.sendMessage(chatId, "You already airdrop token!");
                            }
                        } else {
                            bot.sendMessage(chatId, "Your wallet address doesn't match with your game wallet address!.Please try with another wallet!");
                        }
                    }
                })
            }
        })
    });

    bot.onText(/\/start/, async (msg) => {
        const chatId = msg.chat.id;
        const miniAppImageUrl = 'https://ibb.co/8s3CCZG';
        const miniAppLink = 'https://stage.blad.cash/';
        let description = 'A wallet has been created for you loaded with 1000 FREE blad tokens, and where you can send more blad tokens you buy. \n\n Transfer to';
        const userInfo = await User.findOne({ username: msg.from?.username });
        if (!userInfo) {
            const createWallet = await createSolanaWallet();
            if (!msg.from?.username) return bot.sendMessage(chatId, "Please add your username!");
            await User.create({
                username: msg.from?.username,
                phone_num: '',
                email: '',
                wallet_address: createWallet.publicKey,
                secret_address: createWallet.secretKey,
            });
            description = description + ' ' + createWallet.publicKey;
        } else {
            description = description + ' ' + userInfo.wallet_address;
        }

        const options = {
            reply_markup: {
                inline_keyboard: [
                    [
                        {
                            text: 'See public key',
                            callback_data: 'see_public_key'
                        },
                        {
                            text: 'See private key',
                            callback_data: 'see_private_key'
                        }
                    ],
                    [
                        {
                            text: 'Token Balance',
                            callback_data: 'token_balance'
                        },
                        {
                            text: 'Sol Balance',
                            callback_data: 'sol_balance'
                        }
                    ],
                    [
                        {
                            text: 'Withdraw Tokens',
                            callback_data: 'withdraw_tokens'
                        },
                        {
                            text: 'Withdraw Sol',
                            callback_data: 'withdraw_sol'
                        }
                    ],
                    [
                        {
                            text: 'I understand',
                            web_app: {
                                url: miniAppLink // This URL will open inside Telegram
                            }
                        }
                    ],
                ]
            }
        };

        bot.sendPhoto(chatId, miniAppImageUrl, {
            caption: description,
            reply_markup: options.reply_markup
        }).catch((error: any) => {
            console.error('Error sending the image:', error.message);
        });
    });

    bot.on('callback_query', async (query: CallbackQuery) => {
        console.log("Call back Query");
        if (!query.message) return;
        const chatId = query.message.chat.id;
        const data = query.data;
        const user = await User.findOne({ username: query.from?.username });
        if (data === 'see_public_key') {
            const msg = await bot.sendMessage(chatId, `Here is your public key: ${user?.wallet_address} \n\n It will be deleted after 10 sec.`);
            setTimeout(async () => {
                try {
                    await bot.deleteMessage(chatId, msg.message_id);
                    console.log("Message deleted successfully.");
                } catch (error) {
                    console.error("Failed to delete the message:", error);
                }
            }, 10000);
        } else if (data === 'see_private_key') {
            const msg = await bot.sendMessage(chatId, `Here is your private key: ${user?.secret_address} \n\n It will be deleted after 10 sec.`);
            setTimeout(async () => {
                try {
                    await bot.deleteMessage(chatId, msg.message_id);
                    console.log("Message deleted successfully.");
                } catch (error) {
                    console.error("Failed to delete the message:", error);
                }
            }, 10000);
        } else if (data === 'withdraw_tokens') {
            const msg = await bot.sendMessage(chatId, `Please input your wallet address for withdraw tokens`);
            bot.once('message', async (msg) => {
                const walletAddress = msg.text;
                if (walletAddress === "" || walletAddress === undefined) {
                    await bot.sendMessage(chatId, "Please input your wallet address for withdraw tokens");
                    return;
                } else {
                    if (isValidSolanaAddress(walletAddress))
                        try {
                            const signature = await Withdraw.token(user, walletAddress);
                            await bot.sendMessage(chatId, `Your transaction hash is ${signature}`);
                        } catch (error) {
                            console.log(error);
                            await bot.sendMessage(chatId, "Error occurred while trying to withdraw tokens.");
                        }
                    else {
                        await bot.sendMessage(chatId, "Please input a valid wallet address");
                    }
                }
            })
        } else if (data === 'withdraw_sol') {
            const msg = await bot.sendMessage(chatId, `Please input your wallet address for withdraw sol`);
            bot.once('message', async (msg) => {
                const walletAddress = msg.text;
                if (walletAddress === "" || walletAddress === undefined) {
                    await bot.sendMessage(chatId, "Please input your wallet address for withdraw tokens");
                    return;
                }
                if (isValidSolanaAddress(walletAddress)) {
                    try {
                        const signature = await Withdraw.sol(user, walletAddress);
                        await bot.sendMessage(chatId, `Your transaction hash is ${signature}`);
                    } catch (error) {
                        console.log(error);
                        await bot.sendMessage(chatId, "Error occurred while trying to withdraw sol.");
                    }
                } else {
                    await bot.sendMessage(chatId, "Invalid wallet address");
                }
            })
        } else if (data === 'token_balance') {
            const balance = await tokenBalance(user?.wallet_address || '');
            const msg = await bot.sendMessage(chatId, `Your token balance is ${balance / 10 ** 9}`);
            setTimeout(() => {
                bot.deleteMessage(chatId, msg.message_id);
            }, 5000);
        } else if (data === 'sol_balance') {
            const balance = await solBalance(user?.wallet_address || '');
            const msg = await bot.sendMessage(chatId, `Your sol balance is ${balance / 10 ** 9}`);
            setTimeout(() => {
                bot.deleteMessage(chatId, msg.message_id);
            }, 5000);
        }
        await bot.answerCallbackQuery(query.id);
    });
}
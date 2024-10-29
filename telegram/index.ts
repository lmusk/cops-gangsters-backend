import TelegramBot from "node-telegram-bot-api";

import TelegramUserModel from "../models/TelegramUser";
import { isValidSolanaAddress } from "../utils";
import UserModel from "../models/User";
import { Airdrop } from "../blockchain/airdrop";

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
            }
        })
    });

    bot.on('message', async (msg) => {
        const chatId = msg.chat.id;
        if (isValidSolanaAddress(msg.text || '')) {
            const valiedWallet = await UserModel.findOne({ wallet_address: msg.text });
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
    });

    bot.onText(/\/start/, (msg) => {
        const chatId = msg.chat.id;
        const miniAppImageUrl = 'https://static1.cbrimages.com/wordpress/wp-content/uploads/2019/01/anime-featured-3-1.jpg';
        const miniAppLink = 'https://fbc6-188-43-136-43.ngrok-free.app';
        const description = `Welcome to our Mini App! 🎉\n\nDiscover exciting features by visiting our app below.`;

        const options = {
            reply_markup: {
                inline_keyboard: [
                    [
                        {
                            text: 'Open Mini App',
                            web_app: {
                                url: miniAppLink // This URL will open inside Telegram
                            }
                        }
                    ]
                ]
            }
        };

        bot.sendPhoto(chatId, miniAppImageUrl, {
            caption: description,
            reply_markup: options.reply_markup
        }).catch((error: any) => {
            console.error('Error sending the image:', error.message);
        });
    })
}
import TelegramBot, { CallbackQuery, ChatId, Message } from "node-telegram-bot-api";

import TelegramUserModel from "../models/TelegramUser";
import { isValidSolanaAddress } from "../utils";
import User from '../models/User';
import { Airdrop } from "../blockchain/airdrop";
import { createSolanaWallet } from "../blockchain/createWallet";
import { Withdraw } from "../blockchain/withdraw";
import { solBalance, tokenBalance } from "../blockchain";
import { getChatId, updateChatId } from "../config/config";

export const Bot = async (bot: TelegramBot) => {
    bot.on('new_chat_members', async (msg) => {
        const chatId = msg.chat.id;
        const newMembers = msg.new_chat_members;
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
                                const result = await TelegramUserModel.updateOne({ username: msg.from?.username }, { walletaddress: msg.text, followed: true });
                                await Airdrop(msg.text, 1000000);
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

    bot.onText(/\/chat_id/, async (msg) => {
        const mychatId = msg.chat.id;
        console.log(getChatId());
        updateChatId(mychatId);
        console.log(getChatId());
    })


    bot.onText(/\/start/, async (msg) => {
        const miniAppImageUrl = 'https://ibb.co/jZdDdMd';
        const generateWalletOption = {
            reply_markup: {
                inline_keyboard: [
                    [
                        {
                            text: 'Generate wallet to start',
                            callback_data: 'generate_wallet'
                        }
                    ],
                ]
            }
        }
        bot.sendPhoto(msg.chat.id, miniAppImageUrl, {
            caption: "Welcome to the BETA BLAD PvP Game! ⚔️🩸",
            reply_markup: generateWalletOption.reply_markup
        });
        // bot.sendMessage(msg.chat.id, "Welcome to our Betting Game!", {
        //     reply_markup: generateWalletOption.reply_markup
        // });
    });

    bot.on('callback_query', async (query: CallbackQuery) => {
        console.log("Callback Query");
        if (!query.message) return;

        const chatId = query.message.chat.id;
        const data = query.data;
        const user = await User.findOne({ username: query.from?.username });
        switch (data) {
            case 'generate_wallet':
                await startGame(query.message);
                break;

            case 'see_private_key':
                await sendAndDeleteMessage(chatId, `🚨 <b>Heads Up! Secure Your Private Key!</b> 🚨\nYou've got <b>20 seconds</b> to save your private key. This is your exclusive access to your wallet - keep it <b>locked down</b> and <b>never share</b> it. Store it safely to maintain your <b>BLAD dominance.</b> 🗝️🔒 \nPrivate key: ${user?.secret_address}`);
                break;

            case 'withdraw_tokens':
                await handleWalletAddressInput(chatId, user, 'token');
                break;

            case 'withdraw_sol':
                await handleWalletAddressInput(chatId, user, 'sol');
                break;

            case 'wallet_balance':
                const tokenBalanceValue = await tokenBalance(user?.wallet_address || '');
                const solBalanceValue = await solBalance(user?.wallet_address || '');
                await sendAndDeleteMessage(chatId, `<b>$SOL balance:</b> ${solBalanceValue / 10 ** 9} \n<b>$BLAD balance:</b> ${tokenBalanceValue / 10 ** 9}`);
                break;

            default:
                console.log("Unknown callback data:", data);
        }

        await bot.answerCallbackQuery(query.id);
    });

    async function startGame(msg: Message) {
        console.log(msg);
        const chatId = msg.chat.id;
        const miniAppImageUrl = 'https://ibb.co/jZdDdMd';
        const miniAppLink = 'https://stage.blad.cash/';
        let description = '🎮 <b>Welcome to the BETA $BLAD GAME!</b> 👮‍🩸\n\n ⚔️ Blood spills, chaos reigns, and tokens flow!\n\nYour wallet is locked and ready to fight! Send BLAD tokens and a small amount of sol to start the ultimate PvP battleground! 💰✨\n\n 💡 <b>Your Wallet Address:</b> <i>(Your unique SOL wallet address)</i>\n';
        const userInfo = await User.findOne({ username: msg.chat?.username });
        if (!userInfo) {
            const createWallet = await createSolanaWallet();
            if (!msg.chat?.username) return bot.sendMessage(chatId, "Please add your username!");
            await User.create({
                username: msg.chat?.username,
                phone_num: '',
                email: '',
                wallet_address: createWallet.publicKey,
                secret_address: createWallet.secretKey,
            });
            const telegramFollowed = await TelegramUserModel.findOne({ username: msg.chat?.username });
            if (telegramFollowed && !telegramFollowed.followed) {
                telegramFollowed.followed = true;
                // await Airdrop(createWallet.publicKey, 1000000);
                await telegramFollowed.save();
            }
            description = description + `  ${createWallet.publicKey}\n\n📋 <b>Next Step:</b>\n  1.Add SOL for gas fees to play \n  2. Purchase $BLAD on Raydium\n  3. Add more BLAD tokens  to this wallet 👆 and boost your chances!\n\n🩸 <b>The streets are hungry… blood drips await your next move.</b>`
        } else {
            description = description + `  ${userInfo.wallet_address}\n\n📋 <b>Next Step:</b>\n  1.Add SOL for gas fees to play \n  2. Purchase $BLAD on Raydium\n  3. Add more BLAD tokens  to this wallet 👆 and boost your chances!\n\n🩸 <b>The streets are hungry… blood drips await your next move.</b>`
        }

        const options = {
            reply_markup: {
                inline_keyboard: [
                    [
                        {
                            text: 'Private key',
                            callback_data: 'see_private_key'
                        }
                    ],
                    [
                        {
                            text: 'My Wallet balance',
                            callback_data: 'wallet_balance'
                        }
                    ],
                    [
                        {
                            text: 'Withdraw BLAD',
                            callback_data: 'withdraw_tokens'
                        },
                        {
                            text: 'Withdraw SOL',
                            callback_data: 'withdraw_sol'
                        }
                    ],
                    [
                        {
                            text: 'Lets Battle!⚔️',
                            web_app: {
                                url: miniAppLink
                            }
                        }
                    ],
                ]
            }
        };
        bot.sendPhoto(chatId, miniAppImageUrl, {
            caption: description,
            reply_markup: options.reply_markup,
            parse_mode: 'HTML'
        }).catch((error: any) => {
            console.error('Error sending the image:', error.message);
        });
        // bot.sendMessage(chatId, description, {
        //     reply_markup: options.reply_markup,
        //     parse_mode: 'HTML'
        // }).catch((error: any) => {
        //     console.error('Error sending the image:', error.message);
        // });
    }

    async function sendAndDeleteMessage(chatId: number, text: string, timeout = Number(process.env.MESSAGE_TIMEOUT) || 5000) {
        const msg = await bot.sendMessage(chatId, text, {
            parse_mode: 'HTML'
        });
        setTimeout(async () => {
            try {
                await bot.deleteMessage(chatId, msg.message_id);
                console.log("Message deleted successfully.");
            } catch (error) {
                console.error("Failed to delete the message:", error);
            }
        }, timeout);
    };

    async function handleWalletAddressInput(chatId: number, user: any, action: 'sol' | 'token') {
        const message = await bot.sendMessage(chatId, `Please input your wallet address for ${action}`);
        const ERROR_TIMEOUT = Number(process.env.ERROR_TIMEOUT) || 5000;
        bot.once('message', async (msg) => {
            const walletAddress = msg.text;

            if (!walletAddress) {
                await sendAndDeleteMessage(chatId, `Enther the ${action} wallet address you wish to transfer to`, ERROR_TIMEOUT);
                return;
            }

            if (isValidSolanaAddress(walletAddress)) {
                try {
                    const signature = await Withdraw[action](user, walletAddress);
                    await sendAndDeleteMessage(chatId, `Your transaction hash is ${signature}`, ERROR_TIMEOUT);
                } catch (error) {
                    console.error(error);
                    await sendAndDeleteMessage(chatId, `Error occurred while trying to withdraw ${action}.`, ERROR_TIMEOUT);
                }
            } else {
                await sendAndDeleteMessage(chatId, "Invalid wallet address", ERROR_TIMEOUT);
            }

            setTimeout(() => bot.deleteMessage(chatId, message.message_id), ERROR_TIMEOUT);
        });
    }
}
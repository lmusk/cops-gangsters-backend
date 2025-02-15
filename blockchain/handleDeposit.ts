import { PublicKey } from "@solana/web3.js";
import TelegramBot from "node-telegram-bot-api";
import { admin_wallet_address, connection, getTokenAccounts, getTokenAddress } from ".";
import StakingHistoryModel from "../models/StakingHistory";
import StakingModel from "../models/Staking";
import StakingWalletModel from "../models/StakingWallets";
import ConfigModel from "../models/Config";
import { converNumberType, generateStakingWallet } from "../utils";
import { pledgeSockets } from "../socket";
import { getChatId } from "../config/config";
import StakingAmountModel from "../models/StakingAmount";

export const HandleDeposit = async (bot: TelegramBot) => {
  try {
    const stakingWallets = await StakingWalletModel.find();
    for (const wallet of stakingWallets) {
      const tokenAccountAddress = await getTokenAddress(
        new PublicKey(wallet.staking_publicKey)
      )
      let signatures: any;
      // let beforeSignature: any;
      if (!wallet.beforeSignature) {
        signatures = await connection.getSignaturesForAddress(
          tokenAccountAddress.address
        );
      } else {
        signatures = await connection.getSignaturesForAddress(
          tokenAccountAddress.address,
          {
            until: wallet.beforeSignature
          }
        );
      }

      if (signatures.length > 0) {
        signatures.map(async (signature: any) => {
          const transaction = await connection.getParsedTransaction(
            signature.signature
          );

          if (transaction && transaction.meta && transaction.meta.preTokenBalances) {
            const involvedTokenTransfer = transaction.transaction.message.instructions.some(
              (instruction: any) => {
                return (
                  instruction.parsed &&
                  instruction.parsed.info &&
                  instruction.parsed.info.destination ===
                  tokenAccountAddress.address.toBase58()
                )
              }
            )
            if (involvedTokenTransfer) {
              transaction.transaction.message.instructions.forEach(async (instruction: any) => {
                if (instruction.parsed && instruction.parsed.info) {
                  const sendAmount =
                    instruction.parsed.info.tokenAmount?.uiAmount || 0;
                  const senderAddress =
                    instruction.parsed.info.multisigAuthority;
                  if (sendAmount > 0 && senderAddress) {

                    console.log("sendAmount:", sendAmount, "senderAddress:", senderAddress);
                    await StakingHistoryModel.create({
                      wallet_address: senderAddress,
                      stakeAmount: sendAmount,
                    });
                    const user = await StakingModel.findOne({
                      wallet_address: senderAddress,
                    });
                    if (!user) {
                      await StakingModel.create({
                        wallet_address: senderAddress,
                        stakeAmount: sendAmount,
                      });
                    } else {
                      await StakingModel.updateOne({
                        stakeAmount: user.stakeAmount + sendAmount,
                      });
                    }

                    const stakeAmounts = await StakingAmountModel.findOne({});

                    if (stakeAmounts) {
                      await StakingAmountModel.updateOne({ _id: stakeAmounts._id }, { stakeAmount: stakeAmounts.stakeAmount + sendAmount });
                    }

                    if (pledgeSockets[senderAddress]) {
                      pledgeSockets[senderAddress].emit("deposit", {
                        stakeAmount: user
                          ? user.stakeAmount + sendAmount
                          : 0 + sendAmount,
                      });
                      const tokenHolders = await getTokenAccounts();
                      const botMessage = '<b>New Pledge Alert!</b>\n' +
                        `Wallet ${senderAddress.slice(0, 5)}...${senderAddress.slice(-4)} just dropped ${converNumberType(sendAmount)} BLAD tokens on the block!💰\n\n` +
                        `<i>Pledge Bar:</i> <code>${(Number(stakeAmounts?.stakeAmount) / Number(stakeAmounts?.defaultStakingAmount)).toFixed(2)}%</code> Locked & Loaded 📈\n` +
                        '<i>BLAD Syndicate:</i> 148 Deep 🏴\n' +
                        `<i>Total Holders:</i> ${tokenHolders} Strong 📊\n\n` +
                        '💎 Pledgers Play in a Different League. 💎\n' +
                        'Holders stack, but pledgers fuel the fire.\n\n' +
                        `🔗 <a href="https://app.blad.cash/">Track Wallet | Pledge Now</a>\n\n` +
                        'We’re not here to hold – we’re here to build. Let’s hit 100% and set it ablaze! 🔥';

                      bot.sendMessage(getChatId(), botMessage, {
                        parse_mode: 'HTML'
                      });
                    }
                    await StakingWalletModel.updateOne({ staking_publicKey: wallet.staking_publicKey }, { beforeSignature: signatures[0].signature })
                  }
                }
              })
            }
          }
        })
      }
    }
    setTimeout(() => {
      HandleDeposit(bot);
    }, 20000);
  } catch (error) {
    console.log(error);
  }
};
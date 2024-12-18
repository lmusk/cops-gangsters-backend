import { PublicKey } from "@solana/web3.js";
import { admin_wallet_address, connection, getTokenAddress } from ".";
import StakingHistoryModel from "../models/StakingHistory";
import StakingModel from "../models/Staking";
import StakingWalletModel from "../models/StakingWallets";
import ConfigModel from "../models/Config";
import { generateStakingWallet } from "../utils";
import { pledgeSockets } from "../socket";

export const HandleDeposit = async () => {
  try {
    const stakingWallets = await StakingWalletModel.find({ available: true });
    for (const wallet of stakingWallets) {
      const tokenAccountAddress = await getTokenAddress(
        new PublicKey(wallet.staking_publicKey)
      );

      const signatures = await connection.getSignaturesForAddress(
        tokenAccountAddress.address
      );
      let beforeSignature = signatures[signatures.length - 1].signature;
      const handleTransactions = async () => {
        const signatures = await connection.getSignaturesForAddress(
          tokenAccountAddress.address,
          {
            until: beforeSignature,
          }
        );
        if (signatures.length > 0) {
          signatures.map(async (signature) => {
            const transaction = await connection.getParsedTransaction(
              signature.signature
            );
            if (
              transaction &&
              transaction.meta &&
              transaction.meta.preTokenBalances
            ) {
              const involvedTokenTransfer =
                transaction.transaction.message.instructions.some(
                  (instruction: any) => {
                    return (
                      instruction.parsed &&
                      instruction.parsed.info &&
                      instruction.parsed.info.destination ===
                        tokenAccountAddress.address.toBase58()
                    );
                  }
                );

              if (involvedTokenTransfer) {
                transaction.transaction.message.instructions.forEach(
                  async (instruction: any) => {
                    if (instruction.parsed && instruction.parsed.info) {
                      const sendAmount =
                        instruction.parsed.info.tokenAmount.uiAmount || 0;
                      const senderAddress =
                        instruction.parsed.info.multisigAuthority;
                      // const senderAddress = (transaction.transaction.message.accountKeys[senderIndex]);
                      console.log(
                        "Sender Address:",
                        senderAddress,
                        "Send Amount:",
                        sendAmount
                      );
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
                      const config = await ConfigModel.findOne({});
                      if (
                        tokenAccountAddress + sendAmount >
                        (config ? config.max_pledge_amount : 100000000)
                      ) {
                        await StakingWalletModel.updateOne(
                          { staking_publicKey: wallet.staking_publicKey },
                          { available: false }
                        );
                        await generateStakingWallet();
                      }
                      if (pledgeSockets[senderAddress])
                        pledgeSockets[senderAddress].emit("deposit", {
                          stakeAmount: user
                            ? user.stakeAmount + sendAmount
                            : 0 + sendAmount,
                        });
                    }
                  }
                );
              }
            }
          });
          beforeSignature = signatures[0].signature;
        }
        setTimeout(() => {
          handleTransactions();
        }, 20000);
      };
      handleTransactions();
    }
  } catch (error) {
    console.log(error);
  }
};

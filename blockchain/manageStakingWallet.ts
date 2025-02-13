import { Keypair, LAMPORTS_PER_SOL, PublicKey, sendAndConfirmTransaction, SystemProgram, Transaction } from "@solana/web3.js";
import { admin_payer, connection, getTokenAddress, tokenBalance, tokenMintAddress } from ".";
import StakingWalletModel from "../models/StakingWallets";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";
import { createTransferInstruction, getMint } from "@solana/spl-token";

const stakingMainAddress = process.env.STAKING_MAIN_ADDRESS;

export async function ManageStakingWallet() {
    const stakingWallet = await StakingWalletModel.findOne().sort({ createdAt: 1 });
    const currentTime = Date.now();
    if (stakingWallet) {
        const createdAt = new Date(stakingWallet.createdAt).getTime();
        if (currentTime > createdAt + 1000 * 60 * 20) {
            const balance = await tokenBalance(stakingWallet.staking_publicKey);
            const mintInfo = await getMint(connection, tokenMintAddress);

            const stakingAccount: Keypair = Keypair.fromSecretKey(bs58.decode(stakingWallet.staking_secretKey));
            const stakingTokenAddress = await getTokenAddress(stakingAccount.publicKey);
            const stakingMainTokenAddress = await getTokenAddress(new PublicKey(`${stakingMainAddress}`));
            const balanceLamports = await connection.getBalance(admin_payer.publicKey);
            console.log(balanceLamports,LAMPORTS_PER_SOL / 10000,balance / (10 ** mintInfo.decimals) * LAMPORTS_PER_SOL);
            const transaction = new Transaction().add(SystemProgram.transfer({
                fromPubkey: admin_payer.publicKey,
                toPubkey: stakingAccount.publicKey,
                lamports: LAMPORTS_PER_SOL / 1000
            }));

            try {
                const sendSolSig = await sendAndConfirmTransaction(connection, transaction, [admin_payer]);
                console.log('Send sol to staking address:', sendSolSig);
                const tx = new Transaction().add(createTransferInstruction(
                    stakingTokenAddress.address,
                    stakingMainTokenAddress.address,
                    stakingAccount.publicKey,
                    balance / (10 ** mintInfo.decimals) * LAMPORTS_PER_SOL
                ));

                const latestBlockHash = await connection.getLatestBlockhash('confirmed');
                tx.recentBlockhash = await latestBlockHash.blockhash;
                const sendTokenSig = await sendAndConfirmTransaction(connection, tx, [stakingAccount]);
                console.log('Send token to staking main Address:', sendTokenSig);
                const deleteStakingAccount = await StakingWalletModel.deleteOne({
                    staking_publicKey: stakingWallet.staking_publicKey
                });

                console.log("Deleted Staking Account:", deleteStakingAccount);
            } catch (error) {
                console.error('Transaction failed sotoress:', error);
            }
        }
    }
}
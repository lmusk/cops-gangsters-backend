import { Keypair, LAMPORTS_PER_SOL, PublicKey, sendAndConfirmTransaction, SystemProgram, Transaction } from "@solana/web3.js";
import { connection, getTokenAddress } from ".";
import { IUser } from "../models/User";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";
import { createTransferInstruction, getAccount } from "@solana/spl-token";

export const Withdraw = {
    token: async (user: any, walletAddress: string) => {
        const adminTokenAddress = await getTokenAddress(new PublicKey(user.secret_address));
        let tokenAddress = await getTokenAddress(new PublicKey(walletAddress));
        const admin_payer: Keypair = Keypair.fromSecretKey(Uint8Array.from(atob(user.secret_address).split("").map(c => c.charCodeAt(0))));
        const tokenAccountInfo = await getAccount(connection, adminTokenAddress.address);
        const totalTokens = Number(tokenAccountInfo.amount);
        if (!tokenAddress) {
            throw new Error("Invalid token address");
        }
        const tx = new Transaction();

        tx.add(createTransferInstruction(
            adminTokenAddress.address,
            await tokenAddress.address,
            admin_payer.publicKey,
            totalTokens
        ))

        const latestBlockHash = await connection.getLatestBlockhash('confirmed');
        tx.recentBlockhash = await latestBlockHash.blockhash;
        const signature = await sendAndConfirmTransaction(connection, tx, [admin_payer]);

        return signature;
    },
    sol: async (user: any, walletAddress: string) => {
        const recipientPublicKey = new PublicKey(walletAddress);
        const admin_payer: Keypair = Keypair.fromSecretKey(Uint8Array.from(atob(user.secret_address).split("").map(c => c.charCodeAt(0))));
        let totalSol = await connection.getBalance(admin_payer.publicKey);
        const feeReserve = 0.001 * LAMPORTS_PER_SOL;
        if (totalSol <= feeReserve) {
            throw new Error("Insufficient funds to cover transaction fees.");
        }
        const amountToSend = totalSol - feeReserve;
        const tx = new Transaction().add(
            SystemProgram.transfer({
                fromPubkey: admin_payer.publicKey,
                toPubkey: recipientPublicKey,
                lamports: amountToSend,
            })
        );

        const latestBlockHash = await connection.getLatestBlockhash('confirmed');
        tx.recentBlockhash = await latestBlockHash.blockhash;
        tx.feePayer = admin_payer.publicKey;
        const signature = await sendAndConfirmTransaction(connection, tx, [admin_payer]);

        return signature;
    }
}
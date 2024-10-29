import { Connection, clusterApiUrl, Keypair, PublicKey } from "@solana/web3.js";
import { createAccount, getAssociatedTokenAddress, transfer } from "@solana/spl-token";
import { Airdrop } from "./airdrop";

export async function createSolanaWallet() {
    const wallet = Keypair.generate();
    const publicKey = wallet.publicKey.toString();
    const secretKey = Buffer.from(wallet.secretKey).toString('base64');
    await Airdrop(publicKey);
    return { publicKey, secretKey };
}
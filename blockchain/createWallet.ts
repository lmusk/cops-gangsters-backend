import { Keypair } from "@solana/web3.js";

export function createSolanaWallet() {
    const wallet = Keypair.generate();
    const publicKey = wallet.publicKey.toString();
    const secretKey = Buffer.from(wallet.secretKey).toString('base64');

    return { publicKey, secretKey };
}
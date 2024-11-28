import { Keypair } from "@solana/web3.js";
import { Airdrop } from "./airdrop";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";

export async function createSolanaWallet() {
    const wallet = Keypair.generate();
    const publicKey = wallet.publicKey.toString();
    const secretKey = bs58.encode(wallet.secretKey);
    // await Airdrop(publicKey,1000000);
    return { publicKey, secretKey };
}
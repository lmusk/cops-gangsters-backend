import { PublicKey, Transaction, sendAndConfirmTransaction } from "@solana/web3.js";
import { admin_payer, admin_wallet_address, connection, getTokenAddress, tokenMintAddress } from "."
import { createTransferInstruction } from "@solana/spl-token";

export const Airdrop = async (address: string,amount:number) => {
    const adminTokenAddress = await getTokenAddress(new PublicKey(admin_wallet_address));
    let tokenAddress = await getTokenAddress(new PublicKey(address));
    if (!tokenAddress) {

    }
    const tx = new Transaction();

    tx.add(createTransferInstruction(
        adminTokenAddress.address,
        await tokenAddress.address,
        admin_payer.publicKey,
        amount * 10 ** 9
    ))

    const latestBlockHash = await connection.getLatestBlockhash('confirmed');
    tx.recentBlockhash = await latestBlockHash.blockhash;
    const signature = await sendAndConfirmTransaction(connection, tx, [admin_payer]);

    return signature;
}
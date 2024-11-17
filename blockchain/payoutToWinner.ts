import { Keypair, LAMPORTS_PER_SOL, PublicKey, sendAndConfirmTransaction, Transaction, TransactionInstruction, TransactionMessage, VersionedTransaction } from "@solana/web3.js";
import { connection, admin_wallet_address, admin_payer, PROGRAM_ID, getPDAAdress, getAdminTokenAccountAddress, getTokenAddress, tokenMintAddress } from ".";
import { Program, AnchorProvider, BN, Wallet, Idl } from "@coral-xyz/anchor";

import IDL from "./idl.json";
import { TOKEN_PROGRAM_ID, createTransferInstruction, getAssociatedTokenAddress } from "@solana/spl-token";
import { IUser } from "../models/User";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";

export const PayoutToWinner = async (user: IUser, tokenAmount: number) => {
    try {
        const { wallet_address } = user;
        const adminTokenAddress = await getTokenAddress(new PublicKey(admin_wallet_address));
        const playerTokenAddress = await getTokenAddress(new PublicKey(wallet_address));
        const tx = new Transaction();

        tx.add(createTransferInstruction(
            adminTokenAddress.address,
            playerTokenAddress.address,
            admin_payer.publicKey,
            tokenAmount * LAMPORTS_PER_SOL
        ))

        const latestBlockHash = await connection.getLatestBlockhash('confirmed');
        tx.recentBlockhash = await latestBlockHash.blockhash;
        const signature = await sendAndConfirmTransaction(connection, tx, [admin_payer]);

        const confirmation = await connection.getSignatureStatus(signature);

        console.log("Payout To Winner:", signature, "=========", confirmation);
    } catch (error: any) {
        console.log("Payout To Winner Error:", error.Message);
    }
}

// export const PayoutToWinner = async (user: IUser, roundId: number, tokenAmount: number) => {
//     const { wallet_address, secret_address } = user;
//     try {
//         const player_payer: Keypair = Keypair.fromSecretKey(bs58.decode(secret_address));
//         const wallet = new Wallet(admin_payer);
//         const provider = new AnchorProvider(connection, wallet, {
//             commitment: "processed",
//         });
//         const pda = await getPDAAdress();
//         const program = new Program(IDL as Idl, PROGRAM_ID, provider);
//         const tokenForPlayer = await getAssociatedTokenAddress(
//             tokenMintAddress,
//             new PublicKey(wallet_address)
//         );

//         const payoutIxn = await program.methods
//             .payout(new BN(roundId), new BN(tokenAmount * LAMPORTS_PER_SOL))
//             .accounts({
//                 player: player_payer.publicKey,
//                 pda,
//                 token: tokenMintAddress,
//                 tokenForPlayer,
//                 tokenForAdmin: new PublicKey("44mPcXPiruSTvm6v5Wkq7Z5pxjRiWJLRqXw5mBV557vi"),
//                 tokenProgram: TOKEN_PROGRAM_ID
//             })
//             .instruction();

//         const instructions: TransactionInstruction[] = [payoutIxn];
//         let blockhash = await connection.getLatestBlockhash();
//         let message = new TransactionMessage({
//             payerKey: wallet.publicKey,
//             recentBlockhash: blockhash.blockhash,
//             instructions,
//         }).compileToV0Message();
//         let transaction = new VersionedTransaction(message);
//         let signedTxn = await wallet.signTransaction(transaction);
//         let tx = await connection.sendTransaction(signedTxn, {
//             skipPreflight: true,
//         });

//         const confirmation = await connection.getSignatureStatus(tx);

//         console.log("Payout To Winner Tx:", confirmation, "TX:", tx);
//     } catch (error: any) {
//         console.log("Payout To Winner Error:", error.message);
//     }
// }
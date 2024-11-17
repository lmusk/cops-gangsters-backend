import { Keypair, LAMPORTS_PER_SOL, PublicKey, sendAndConfirmTransaction, Transaction, TransactionInstruction, TransactionMessage, VersionedTransaction } from "@solana/web3.js";
import { Program, AnchorProvider, BN, Wallet, Idl } from "@coral-xyz/anchor";
import { TOKEN_PROGRAM_ID, createTransferInstruction, getAssociatedTokenAddress } from "@solana/spl-token";
import { IUser } from "../models/User";
import IDL from "./idl.json";
import { PROGRAM_ID, admin_wallet_address, connection, getPDAAdress, getTokenAddress, tokenMintAddress } from ".";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";

export const PlaceBetToContract = async (tokenAmount:number,user:IUser)=>{
    const {wallet_address,secret_address} = user;
    const player_payer: Keypair = Keypair.fromSecretKey(bs58.decode(secret_address));

    try {
        const playerTokenAddress = await getTokenAddress(new PublicKey(wallet_address));
        const adminTokenAddress = await getTokenAddress(new PublicKey(admin_wallet_address));

        const tx = new Transaction();

        tx.add(createTransferInstruction(
            playerTokenAddress.address,
            adminTokenAddress.address,
            player_payer.publicKey,
            tokenAmount * LAMPORTS_PER_SOL
        ));
        console.log(player_payer);
        const latestBlockHash = await connection.getLatestBlockhash('confirmed');
        tx.recentBlockhash = await latestBlockHash.blockhash;
        const signature = await sendAndConfirmTransaction(connection, tx, [player_payer]);
        const confirmation = await connection.getSignatureStatus(signature);
        console.log("Place Bet To Contract:",signature,"===================",confirmation)
        return {status:true};
    } catch (error:any) {
        console.log(`${"Error placing bet:" + `${error}`}`);
        return {status:false,message: error.Message};
    }
}

// export const PlaceBetToContract = async (user: IUser, roundId: number, tokenAmount: number) => {
//     const { wallet_address, secret_address } = user;
//     try {
//         const player_payer: Keypair = Keypair.fromSecretKey(bs58.decode(secret_address));
//         const wallet = new Wallet(player_payer);
//         const provider = new AnchorProvider(connection, wallet, {
//             commitment: "processed",
//         });
//         const pda = await getPDAAdress();
//         const program = new Program(IDL as Idl, PROGRAM_ID, provider);
//         const tokenForPlayer = await getAssociatedTokenAddress(
//             tokenMintAddress,
//             new PublicKey(wallet_address)
//         );

//         const placeBetIxn = await program.methods
//             .placeBet(new BN(roundId), new BN(tokenAmount * LAMPORTS_PER_SOL))
//             .accounts({
//                 player: player_payer.publicKey,
//                 pda,
//                 token: tokenMintAddress,
//                 tokenForPlayer,
//                 tokenForAdmin: new PublicKey("44mPcXPiruSTvm6v5Wkq7Z5pxjRiWJLRqXw5mBV557vi"),
//                 tokenProgram: TOKEN_PROGRAM_ID
//             })
//             .instruction();

//         const instructions: TransactionInstruction[] = [placeBetIxn];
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
    
//         console.log("Place Bet Tx:", confirmation, "TX:", tx);

//         return { status: true };
//     } catch (error) {
//         console.error("Error placing bet:", error);
//         return { status: false, message: `${"Error placing bet:" + `${error}`}` }
//     }
// }
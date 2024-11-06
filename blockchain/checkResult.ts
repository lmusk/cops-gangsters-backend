import { Keypair, PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction } from "@solana/web3.js";
import { PROGRAM_ID, admin_payer, admin_wallet_address, connection } from "../blockchain";
import { Program, AnchorProvider, BN, Wallet, Idl, web3 } from "@coral-xyz/anchor";
import IDL from "./idl.json";

export const CheckWinnerInContract = async (roundId: number) => {
    try {
        const wallet = new Wallet(admin_payer);
        const provider = new AnchorProvider(connection, wallet, {
            commitment: "processed",
        });
        const balance = await connection.getBalance(admin_payer.publicKey);
        console.log("Current balance is: ", balance / web3.LAMPORTS_PER_SOL);
        const program = new Program(IDL as Idl, PROGRAM_ID, provider);
        const checkResultIxn = await program.methods
            .winner(new BN(roundId))
            .accounts({
                player: admin_payer.publicKey,
                clock: web3.SYSVAR_CLOCK_PUBKEY
            })
            .instruction();
        const resultInstructions: TransactionInstruction[] = [checkResultIxn];
        const blockhash = await connection.getLatestBlockhash();
        const message = new TransactionMessage({
            payerKey: wallet.publicKey,
            recentBlockhash: blockhash.blockhash,
            instructions: resultInstructions,
        }).compileToV0Message();

        const transaction = new VersionedTransaction(message);
        const signedTxn = await wallet.signTransaction(transaction);
        const tx = await connection.sendTransaction(signedTxn, {
            skipPreflight: true,
        });
        const result = await CheckLogs(tx);
        console.log("Checking Result:", result);
        return result === 1 ? true : false;
    } catch (error: any) {
        console.log("Check Result Error:", error.message);
    }
}

const CheckLogs = async (tx: string) => {
    await new Promise(resolve => setTimeout(resolve, 5000));
    const transactionDetails = await connection.getParsedTransaction(tx, { commitment: 'confirmed', maxSupportedTransactionVersion: 0 });
    if (transactionDetails?.meta?.logMessages) {
        for (const log of transactionDetails.meta.logMessages) {
            if (log.includes("CheckWinner:")) {

                // Extract the winner result from log using regular expression
                const matched = log.match(/winner=(\d+)/);
                if (matched) {
                    const winnerResult = parseInt(matched[1], 10);
                    return winnerResult;
                }
            }
        }
    } else {
        CheckLogs(tx);
    }
}
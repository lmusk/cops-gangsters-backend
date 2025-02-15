import dotenv from 'dotenv';
import {
    Connection,
    Keypair,
    PublicKey,
    clusterApiUrl,
    TransactionMessage,
    TransactionInstruction,
    VersionedTransaction,
    LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import bs58 from 'bs58';
import IDL from "./idl.json";
import { TOKEN_PROGRAM_ID, getAccount, getAssociatedTokenAddress, getOrCreateAssociatedTokenAccount } from '@solana/spl-token';
import { AnchorProvider, BN, Idl, Program, Wallet, web3 } from '@coral-xyz/anchor';
import { Airdrop } from './airdrop';

dotenv.config();

export const connection: Connection = new Connection('https://api.devnet.solana.com', 'confirmed');
export const PROGRAM_ID: PublicKey = new PublicKey(`${process.env.PROGRAM_ID}`);
export const admin_wallet_address: string = `${process.env.PUBLIC_KEY}`;
export const admin_secret_address: string = `${process.env.PRIVATE_KEY}`;
export const admin_payer: Keypair = Keypair.fromSecretKey(bs58.decode(admin_secret_address));
export const tokenMintAddress = new PublicKey(`${process.env.TOKEN_MINT_ADDRESS}`);

export const getTokenAddress = async (address: PublicKey) => {
    const tokenAddress = await getOrCreateAssociatedTokenAccount(
        connection,
        admin_payer,
        tokenMintAddress,
        address
    );

    return tokenAddress;
}

export const getTokenAccounts = async () => {
    const wallet = new PublicKey(admin_wallet_address);
    const tokenAccounts = await connection.getTokenAccountsByOwner(wallet, {
        programId: TOKEN_PROGRAM_ID
    });

    return tokenAccounts.value.length;
}

export const getAdminTokenAccountAddress = async () => {
    const adminTokenAccountAddress = await getAssociatedTokenAddress(tokenMintAddress, creator);
    return adminTokenAccountAddress;
}

const creator = admin_payer.publicKey;

export const getPDAAdress = async () => {
    const [pda] = await PublicKey.findProgramAddress(
        [Buffer.from("pool"), tokenMintAddress.toBuffer()],
        PROGRAM_ID
    );

    return pda;
}

async function callCreateAccount() {
    try {
        const wallet = new Wallet(admin_payer);

        const provider = new AnchorProvider(connection, wallet, {
            commitment: "processed",
        });
        const program = new Program(IDL as Idl, PROGRAM_ID, provider);
        const pda = await getPDAAdress();

        const tokenForPda = Keypair.generate();

        const createAccountsIxn = await program.methods
            .createAccount()
            .accounts({
                creator: admin_payer.publicKey,
                pda: pda,
                token: tokenMintAddress,
                tokenForPda: tokenForPda.publicKey,
                tokenProgram: TOKEN_PROGRAM_ID
            })
            .signers([tokenForPda])
            .instruction();

        const instructions: TransactionInstruction[] = [createAccountsIxn];
        const { blockhash } = await connection.getLatestBlockhash();
        const message = new TransactionMessage({
            payerKey: wallet.publicKey,
            recentBlockhash: blockhash,
            instructions,
        }).compileToV0Message();

        const transaction = new VersionedTransaction(message);
        transaction.sign([tokenForPda]);

        const signedTxn = await wallet.signTransaction(transaction);
        const tx = await connection.sendTransaction(signedTxn, {
            skipPreflight: true,
        });

    } catch (error: any) {
        console.log("Call Create Account:", error.message);
    }
}

async function TestCase() {
    // await Airdrop('Dg1MUfxBRAQgLZmB1TKey4JgNYNDWDVAf1XzXuhZQzjC');
    const pda = await getPDAAdress();
    // await Airdrop();

    try {
        const testPrivateKey = '2xae5HP8uMvBXP27XvyYWhiiiXNejTTw3YMcWmgLTrG8fmcH1tfp6ErAuhJ92TmzDr8yPM8xczDBqjQ3WimZDnMp';
        const testPubKey = 'Dg1MUfxBRAQgLZmB1TKey4JgNYNDWDVAf1XzXuhZQzjC';
        const player_payer: Keypair = Keypair.fromSecretKey(bs58.decode(testPrivateKey));
        const wallet = new Wallet(player_payer);
        const pdaPubkey = '44mPcXPiruSTvm6v5Wkq7Z5pxjRiWJLRqXw5mBV557vi'
        const provider = new AnchorProvider(connection, wallet, {
            commitment: "processed",
        });
        const pda = await getPDAAdress();
        const program = new Program(IDL as Idl, PROGRAM_ID, provider);

        const tokenForPlayer = await getAssociatedTokenAddress(
            tokenMintAddress,
            new PublicKey(testPubKey)
        );

        const placeBetIxn = await program.methods
            .placeBet(new BN(1), new BN(1 * LAMPORTS_PER_SOL))
            .accounts({
                player: player_payer.publicKey,
                pda,
                token: tokenMintAddress,
                tokenForPlayer,
                tokenForAdmin: new PublicKey("44mPcXPiruSTvm6v5Wkq7Z5pxjRiWJLRqXw5mBV557vi"),
                tokenProgram: TOKEN_PROGRAM_ID
            })
            .instruction();

        const instructions: TransactionInstruction[] = [placeBetIxn];
        let blockhash = await connection.getLatestBlockhash();
        let message = new TransactionMessage({
            payerKey: wallet.publicKey,
            recentBlockhash: blockhash.blockhash,
            instructions,
        }).compileToV0Message();

        let transaction = new VersionedTransaction(message);
        let signedTxn = await wallet.signTransaction(transaction);
        let tx = await connection.sendTransaction(signedTxn, {
            skipPreflight: true,
        });

        const checkResultIxn = await program.methods
            .winner(new BN(1))
            .accounts({
                player: player_payer.publicKey,
                clock: web3.SYSVAR_CLOCK_PUBKEY
            })
            .instruction();

        const resultInstructions: TransactionInstruction[] = [checkResultIxn];
        blockhash = await connection.getLatestBlockhash();
        message = new TransactionMessage({
            payerKey: wallet.publicKey,
            recentBlockhash: blockhash.blockhash,
            instructions: resultInstructions,
        }).compileToV0Message();

        transaction = new VersionedTransaction(message);
        signedTxn = await wallet.signTransaction(transaction);
        tx = await connection.sendTransaction(signedTxn, {
            skipPreflight: true,
        });
        await new Promise(resolve => setTimeout(resolve, 5000));
        const transactionDetails = await connection.getParsedTransaction(tx, { commitment: 'confirmed', maxSupportedTransactionVersion: 0 });
        if (transactionDetails?.meta?.logMessages) {
            for (const log of transactionDetails.meta.logMessages) {
                if (log.includes("CheckWinner:")) {

                    // Extract the winner result from log using regular expression
                    const matched = log.match(/winner=(\d+)/);
                    if (matched) {
                        const winnerResult = parseInt(matched[1], 10);
                        console.log("Winner Result:", winnerResult);
                    }
                }
            }
        }
    } catch (error: any) {
        console.log("Testing Place Bet Error:", error);
    }
}

export const tokenBalance = async (walletAddress: string) => {
    const tokenAddress = await getTokenAddress(new PublicKey(walletAddress));
    const tokenAccountInfo = await getAccount(connection, tokenAddress.address);
    const totalTokens = Number(tokenAccountInfo.amount);
    return totalTokens;
}

export const solBalance = async (walletAddress: string) => {
    const balance = await connection.getBalance(new PublicKey(walletAddress));

    return balance;
}

// TestCase();

// callCreateAccount();
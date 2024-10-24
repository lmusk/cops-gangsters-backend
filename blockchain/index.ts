// import * as web3 from "@solana/web3.js";
const { PublicKey } = require('@solana/web3.js');
// import * as splToken from "@solana/spl-token";
import { Keypair } from "@solana/web3.js";
import bs58 from 'bs58';
const WALLET_SECRET_KEY = new Uint8Array([
    37, 21, 197, 185, 105, 201, 212, 148, 164, 108, 251, 159, 174, 252, 43, 246,
    225, 156, 38, 203, 99, 42, 244, 73, 252, 143, 34, 239, 15, 222, 217, 91, 132,
    167, 105, 60, 17, 211, 120, 243, 197, 99, 113, 34, 76, 127, 190, 18, 91, 246,
    121, 93, 189, 55, 165, 129, 196, 104, 25, 157, 209, 168, 165, 149,
]);
const PROGRAM_ID = new PublicKey("7jU55vBtmj3gESGpRw2tnQnFQNmtBTTM7wVzCVEEh7F");

console.log(PROGRAM_ID);

// const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');
// const tokenMintAddress = new PublicKey('E5uo7xSficqgn4QXf4NV8V4c53Zv2DCReyssH5pTyYF8');

// const senderKeypair = Keypair.fromSecretKey(Uint8Array.from("3iF4Ju5MygFTAdAkZJ2RzGt5uCGT94PbgsF8qgn6BEtiQEwFGMHMk23zqPdzP6Cs3n3HYfcAwQmHAWmstKyAp8ET"));


const keypair = Keypair.fromSecretKey(
    bs58.decode(
        `${process.env.PRIVATE_KEY}`,
    ),
);
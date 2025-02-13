import { createSolanaWallet } from "../blockchain/createWallet";
import StakingWalletModel from "../models/StakingWallets";

export function isValidSolanaAddress(address: string) {
  // Check if the length is 44 characters
  if (address.length !== 44) {
    return false;
  }

  // Base58 characters (excluding 0, O, and l)
  const base58Regex = /^[1-9A-HJ-NP-Za-km-z]+$/;

  // Test the address against the regex
  return base58Regex.test(address);
}

export function converNumberType(value: number) {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export async function generateStakingWallet(walletAddress: string) {
  console.log("Generating new Staking Wallets...");
  // for (let i = 0; i < 10; i++) {
  const newWallet = await createSolanaWallet();
  await StakingWalletModel.create({
    staking_publicKey: newWallet.publicKey,
    staking_secretKey: newWallet.secretKey,
    wallet_publicKey: walletAddress
  });
  // }

  console.log("Generated Staking wallets Successfully!");

  return { stakingAddress: newWallet.publicKey }
}

// generateStakingWallet();

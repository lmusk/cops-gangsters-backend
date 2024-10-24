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
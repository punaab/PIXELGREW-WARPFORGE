import { NeynarAPIClient } from '@neynar/nodejs-sdk';

if (!process.env.NEYNAR_API_KEY) {
  throw new Error('NEYNAR_API_KEY is not set');
}

export const neynar = new NeynarAPIClient(process.env.NEYNAR_API_KEY);

/**
 * Get verified Ethereum addresses for a Farcaster user
 */
export async function getVerifiedAddresses(fid: number): Promise<string[]> {
  try {
    const user = await neynar.fetchBulkUsers([fid]);
    if (!user.users || user.users.length === 0) {
      return [];
    }

    const verifiedAddresses = user.users[0]?.verifiedAddresses?.eth_addresses || [];
    return verifiedAddresses;
  } catch (error) {
    console.error('Error fetching verified addresses:', error);
    return [];
  }
}


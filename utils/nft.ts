import { createPublicClient, http, Address } from 'viem';
import { base } from 'viem/chains';

const WARPLETS_CONTRACT = (process.env.WARPLETS_CONTRACT || '0x6997065d3f3f037c81d2add5d0cf3b2e914b4e') as `0x${string}`;

// Create Alchemy client for Base
const alchemyClient = createPublicClient({
  chain: base,
  transport: http(`https://base-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`),
});

interface OwnedNFT {
  id: string;
  image: string;
  name?: string;
}

/**
 * Check if an address owns any Warplet NFTs
 * @param address - Ethereum address to check
 * @returns Array of owned Warplet NFTs with token IDs and images
 */
export async function getOwnedWarplets(address: Address): Promise<OwnedNFT[]> {
  try {
    // Use Alchemy NFT API to get owned NFTs
    const response = await fetch(
      `https://base-mainnet.g.alchemy.com/nft/v3/${process.env.ALCHEMY_API_KEY}/getNFTsForOwner?owner=${address}&contractAddresses[]=${WARPLETS_CONTRACT}&withMetadata=true`
    );

    if (!response.ok) {
      throw new Error(`Alchemy API error: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.ownedNfts || data.ownedNfts.length === 0) {
      return [];
    }

    return data.ownedNfts.map((nft: any) => ({
      id: nft.tokenId,
      image: nft.image?.pngUrl || nft.image?.originalUrl || nft.image?.gateway || '',
      name: nft.name || `Warplet #${nft.tokenId}`,
    }));
  } catch (error) {
    console.error('Error fetching owned Warplets:', error);
    throw new Error(`Failed to fetch Warplet NFTs: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get token balance of Warplets for an address
 */
export async function getWarpletBalance(address: Address): Promise<number> {
  try {
    const balance = await alchemyClient.readContract({
      address: WARPLETS_CONTRACT,
      abi: [
        {
          name: 'balanceOf',
          type: 'function',
          stateMutability: 'view',
          inputs: [{ name: 'owner', type: 'address' }],
          outputs: [{ type: 'uint256' }],
        },
      ],
      functionName: 'balanceOf',
      args: [address],
    });

    return Number(balance);
  } catch (error) {
    console.error('Error checking Warplet balance:', error);
    return 0;
  }
}

export { WARPLETS_CONTRACT };


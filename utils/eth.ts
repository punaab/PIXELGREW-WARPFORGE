import axios from 'axios';
import { parseEther, formatEther } from 'viem';

/**
 * Get current ETH price in USD from CoinGecko
 * @returns ETH price in USD
 */
export async function getETHPrice(): Promise<number> {
  try {
    const apiKey = process.env.COINGECKO_API_KEY;
    const url = apiKey
      ? `https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&x_cg_pro_api_key=${apiKey}`
      : 'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd';

    const response = await axios.get(url);
    return response.data.ethereum.usd;
  } catch (error) {
    console.error('Error fetching ETH price:', error);
    // Fallback to a reasonable default if API fails
    return 2500; // Approximate fallback
  }
}

/**
 * Calculate ETH amount equivalent to USD amount
 * @param usdAmount - Amount in USD
 * @returns Object with ETH amount as string and wei value
 */
export async function calculateETHFromUSD(usdAmount: number): Promise<{
  eth: string;
  wei: bigint;
}> {
  const ethPrice = await getETHPrice();
  const ethAmount = usdAmount / ethPrice;

  // Round to 6 decimal places for display, but use full precision for wei
  const ethRounded = parseFloat(ethAmount.toFixed(6));
  const weiAmount = parseEther(ethAmount.toFixed(18));

  return {
    eth: ethRounded.toString(),
    wei: weiAmount,
  };
}

/**
 * Format wei to ETH string
 */
export function formatWeiToETH(wei: bigint | string): string {
  const weiBigInt = typeof wei === 'string' ? BigInt(wei) : wei;
  return formatEther(weiBigInt);
}


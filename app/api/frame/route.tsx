import { Frog } from 'frog';
import { getOwnedWarplets } from '@/utils/nft';
import { calculateETHFromUSD } from '@/utils/eth';
import { base } from 'viem/chains';
import {
  submitImageTo3D,
  pollMeshyTask,
  submitRigging,
  getRiggingResult,
  submitAnimation,
  getAnimationResult,
} from '@/utils/meshy';
import { uploadToPinata } from '@/utils/pinata';
import { saveGeneration } from '@/lib/supabase';
import { getVerifiedAddresses } from '@/lib/neynar';

// Initialize Frog app
export const app = new Frog({
  basePath: '/api/frame',
  // Verify frames using Neynar
  verify: false, // We'll verify manually in each route
});

// State management - store selected Warplet in frame state
type State = {
  selectedWarplet?: {
    id: string;
    image: string;
  };
  wallet?: string;
};

// Initial Frame: Start screen
app.frame('/', (c) => {
  return c.res({
    image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/start`,
    intents: [
      {
        type: 'button',
        text: 'Generate 3D Warplet',
        action: '/check-ownership',
      },
    ],
  });
});

// Check ownership and list Warplets
app.frame('/check-ownership', async (c) => {
  try {
    const { frameMessage, verified } = c;

    if (!verified) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=Invalid request`,
        intents: [
          {
            type: 'button',
            text: 'Try Again',
            action: '/',
          },
        ],
      });
    }

    const fid = frameMessage?.fid;
    if (!fid) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=No FID found`,
        intents: [
          {
            type: 'button',
            text: 'Try Again',
            action: '/',
          },
        ],
      });
    }

    // Get user's verified addresses
    const addresses = await getVerifiedAddresses(fid);
    if (addresses.length === 0) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=No wallet connected`,
        intents: [
          {
            type: 'button',
            text: 'Go Back',
            action: '/',
          },
        ],
      });
    }

    // Check ownership for all addresses
    let ownedTokens: Array<{ id: string; image: string }> = [];
    let verifiedWallet = '';

    for (const addr of addresses) {
      const tokens = await getOwnedWarplets(addr as `0x${string}`);
      if (tokens.length > 0) {
        ownedTokens = tokens;
        verifiedWallet = addr;
        break;
      }
    }

    if (ownedTokens.length === 0) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=You don't own any Warplets`,
        intents: [
          {
            type: 'button',
            text: 'Go Back',
            action: '/',
          },
        ],
      });
    }

    // For MVP, use the first Warplet (can extend to selection UI later)
    const selected = ownedTokens[0];

    // Store state
    const state: State = {
      selectedWarplet: {
        id: selected.id,
        image: selected.image,
      },
      wallet: verifiedWallet,
    };

    return c.res({
      image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/warplet?warpletId=${selected.id}&imageUrl=${encodeURIComponent(selected.image)}`,
      intents: [
        {
          type: 'tx',
          label: 'Pay $10 ETH',
          target: '/pay',
          action: '/generate',
        },
        {
          type: 'button',
          text: 'Cancel',
          action: '/',
        },
      ],
      state: state,
    });
  } catch (error) {
    console.error('Error in check-ownership:', error);
    return c.res({
      image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=${encodeURIComponent(error instanceof Error ? error.message : 'Unknown error')}`,
      intents: [
        {
          type: 'button',
          text: 'Try Again',
          action: '/',
        },
      ],
    });
  }
});

// Transaction handler: Payment
app.transaction('/pay', async (c) => {
  try {
    const { previousState } = c;
    const state = previousState as State | undefined;

    if (!state?.selectedWarplet) {
      return c.error({ message: 'No Warplet selected' });
    }

    // Calculate $10 in ETH
    const { wei } = await calculateETHFromUSD(10);

    const receiverWallet = process.env.RECEIVER_WALLET;
    if (!receiverWallet) {
      return c.error({ message: 'Receiver wallet not configured' });
    }

    return c.res({
      chainId: `eip155:${base.id}`,
      method: 'eth_sendTransaction',
      params: {
        to: receiverWallet as `0x${string}`,
        value: wei.toString(),
      },
    });
  } catch (error) {
    console.error('Error in payment transaction:', error);
    return c.error({ message: error instanceof Error ? error.message : 'Transaction failed' });
  }
});

// Generation flow after payment
app.frame('/generate', async (c) => {
  try {
    const { previousState, frameMessage, transactionId } = c;
    const state = previousState as State | undefined;

    if (!state?.selectedWarplet || !state?.wallet) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=Missing Warplet data`,
        intents: [
          {
            type: 'button',
            text: 'Start Over',
            action: '/',
          },
        ],
      });
    }

    const fid = frameMessage?.fid;
    if (!fid) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=No FID found`,
        intents: [
          {
            type: 'button',
            text: 'Start Over',
            action: '/',
          },
        ],
      });
    }

    // Show processing screen
    return c.res({
      image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/processing`,
      intents: [
        {
          type: 'button',
          text: 'Generate 3D Model',
          action: '/generating',
        },
      ],
      state: state,
    });
  } catch (error) {
    console.error('Error in generate frame:', error);
    return c.res({
      image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=${encodeURIComponent(error instanceof Error ? error.message : 'Unknown error')}`,
      intents: [
        {
          type: 'button',
          text: 'Try Again',
          action: '/',
        },
      ],
    });
  }
});

// Actual generation processing (called when user clicks button)
app.frame('/generating', async (c) => {
  try {
    const { previousState, frameMessage } = c;
    const state = previousState as State | undefined;

    if (!state?.selectedWarplet || !state?.wallet) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=Missing Warplet data`,
        intents: [
          {
            type: 'button',
            text: 'Start Over',
            action: '/',
          },
        ],
      });
    }

    const fid = frameMessage?.fid;
    if (!fid) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=No FID found`,
        intents: [
          {
            type: 'button',
            text: 'Start Over',
            action: '/',
          },
        ],
      });
    }

    const warpletImage = state.selectedWarplet.image;
    const warpletId = state.selectedWarplet.id;

    // Step 1: Image to 3D
    const taskId = await submitImageTo3D(warpletImage, {
      enable_texture: true,
      topology: 'quad',
      ai_model: 'meshy-4',
    });

    // Poll for 3D model completion
    const modelResult = await pollMeshyTask(taskId, `/v2/image-to-3d/${taskId}`);
    if (!modelResult.model_urls?.glb) {
      throw new Error('Failed to generate 3D model');
    }

    const modelUrl = modelResult.model_urls.glb;

    // Step 2: Rigging
    const rigTaskId = await submitRigging(modelUrl, 'humanoid');
    const rigResult = await getRiggingResult(rigTaskId);
    if (!rigResult.model_urls?.glb) {
      throw new Error('Failed to rig model');
    }

    const riggedModelUrl = rigResult.model_urls.glb;

    // Step 3: Animation (using action_id 1 = walk)
    const animTaskId = await submitAnimation(rigTaskId, 1);
    const animResult = await getAnimationResult(animTaskId);
    if (!animResult.model_urls?.glb) {
      throw new Error('Failed to animate model');
    }

    const animatedModelUrl = animResult.model_urls.glb;

    // Step 4: Upload to IPFS
    const { ipfsUrl } = await uploadToPinata(animatedModelUrl, `warplet-${warpletId}-animated.glb`);

    // Step 5: Save to database
    await saveGeneration({
      fid,
      wallet: state.wallet,
      model_url: ipfsUrl,
      warplet_id: warpletId,
    });

    return c.res({
      image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/success?modelUrl=${encodeURIComponent(ipfsUrl)}`,
      intents: [
        {
          type: 'button',
          text: 'View Profile',
          action: '/profile',
        },
        {
          type: 'link',
          text: 'Download Model',
          href: ipfsUrl,
        },
        {
          type: 'button',
          text: 'Generate Another',
          action: '/',
        },
      ],
    });
  } catch (error) {
    console.error('Error in generation:', error);
    return c.res({
      image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=${encodeURIComponent(error instanceof Error ? error.message : 'Generation failed')}`,
      intents: [
        {
          type: 'button',
          text: 'Try Again',
          action: '/',
        },
      ],
    });
  }
});

// Profile Frame: List user generations
app.frame('/profile', async (c) => {
  try {
    const { frameMessage, verified } = c;

    if (!verified) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=Invalid request`,
        intents: [
          {
            type: 'button',
            text: 'Go Back',
            action: '/',
          },
        ],
      });
    }

    const fid = frameMessage?.fid;
    if (!fid) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=No FID found`,
        intents: [
          {
            type: 'button',
            text: 'Go Back',
            action: '/',
          },
        ],
      });
    }

    const { getUserGenerations } = await import('@/lib/supabase');
    const generations = await getUserGenerations(fid);

    if (generations.length === 0) {
      return c.res({
        image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=No generations yet`,
        intents: [
          {
            type: 'button',
            text: 'Generate One',
            action: '/',
          },
        ],
      });
    }

    // For MVP, show the latest generation (can extend to show list later)
    const latest = generations[0];

    return c.res({
      image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/profile?count=${generations.length}`,
      intents: [
        {
          type: 'link',
          text: 'Download Latest',
          href: latest.model_url,
        },
        {
          type: 'button',
          text: 'Generate Another',
          action: '/',
        },
      ],
    });
  } catch (error) {
    console.error('Error in profile:', error);
    return c.res({
      image: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/og/error?message=${encodeURIComponent(error instanceof Error ? error.message : 'Failed to load profile')}`,
      intents: [
        {
          type: 'button',
          text: 'Go Back',
          action: '/',
        },
      ],
    });
  }
});

// Export handlers
export const GET = app.hono.handle;
export const POST = app.hono.handle;


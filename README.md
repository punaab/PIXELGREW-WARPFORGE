# Farcaster Warplet 3D Generation Frame

A Farcaster Frame that allows users to generate animated 3D models from their Warplet NFTs using Meshy AI.

## Features

- Verify Warplet NFT ownership on Base network
- Accept $10 ETH payments via Frame transactions
- Generate rigged and animated 3D models from NFT images
- Store generations in Supabase database
- Upload final models to IPFS via Pinata
- User profile for viewing and downloading generated models

## Setup

### 1. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in all required API keys:

- **NEYNAR_API_KEY**: Get from [neynar.com](https://neynar.com) - Used for Farcaster user verification
- **ALCHEMY_API_KEY**: Get from [dashboard.alchemy.com](https://dashboard.alchemy.com) - Used for Base network NFT queries
- **MESHY_API_KEY**: Get from [meshy.ai/settings/api](https://meshy.ai/settings/api) - Used for 3D model generation
- **SUPABASE_URL** & **SUPABASE_ANON_KEY**: Get from [supabase.com](https://supabase.com) - Used for database storage
- **PINATA_API_KEY** & **PINATA_SECRET_KEY**: Get from [pinata.cloud](https://pinata.cloud) - Used for IPFS storage
- **RECEIVER_WALLET**: Your Ethereum address to receive payment ETH
- **WARPLETS_CONTRACT**: Warplets NFT contract address on Base (default: 0x6997065d3f3f037c81d2add5d0cf3b2e914b4e)
- **COINGECKO_API_KEY**: Optional - Get from [coingecko.com](https://coingecko.com) for ETH price conversion
- **NEXT_PUBLIC_BASE_URL**: Your deployed URL (e.g., `https://your-app.vercel.app`) - Set automatically by Vercel in production

### 2. Database Setup (Supabase)

Create a table called `generations` with the following schema:

```sql
CREATE TABLE generations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  fid INTEGER NOT NULL,
  wallet TEXT NOT NULL,
  model_url TEXT NOT NULL,
  warplet_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_generations_fid ON generations(fid);
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

The Frame will be available at `http://localhost:3000/api/frame`

### 5. Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add all environment variables in Vercel dashboard (Settings → Environment Variables)
   - **Required**: All API keys from step 1
   - **Optional**: `NEXT_PUBLIC_BASE_URL` will be auto-set by Vercel, but you can override it if needed
4. Deploy - Vercel will automatically build and deploy your Frame
5. Share your Frame URL: `https://your-app.vercel.app/api/frame`

#### Environment Variables in Vercel

Go to your project Settings → Environment Variables and add:
- `NEYNAR_API_KEY`
- `ALCHEMY_API_KEY`
- `MESHY_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `PINATA_API_KEY`
- `PINATA_SECRET_KEY`
- `RECEIVER_WALLET`
- `WARPLETS_CONTRACT` (optional, has default)
- `COINGECKO_API_KEY` (optional)

## Testing

- Use [Warpcast](https://warpcast.com) to test Frames in a real Farcaster client
- Use [Frames.js simulator](https://framesjs.org) for quick testing
- Use `ngrok` for local testing with POST endpoints

## Frame Flow

1. **Start** (`/`) - Initial frame with "Generate 3D Warplet" button
2. **Check Ownership** (`/check-ownership`) - Verifies Warplet NFT ownership
3. **Payment** (`/pay`) - Transaction button for $10 ETH payment
4. **Generation** (`/generate`) - Triggers Meshy AI pipeline (Image→3D→Rig→Animate)
5. **Profile** (`/profile`) - View all user generations with download links

## API Endpoints

- `GET/POST /api/frame` - Main Frame handler
- `GET /api/og/start` - OG image for start frame
- `GET /api/og/profile` - OG image for profile frame

## Tech Stack

- **Next.js 14** - React framework
- **Frog** - Farcaster Frame framework
- **Viem** - Ethereum utilities
- **Neynar SDK** - Farcaster integration
- **Supabase** - Database
- **Pinata** - IPFS storage
- **Meshy AI** - 3D model generation

## License

MIT


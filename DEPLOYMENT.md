# Deployment Guide

## Pre-Deployment Checklist

1. ✅ All dependencies installed (`npm install`)
2. ✅ Supabase database created with `generations` table
3. ✅ All API keys obtained and ready
4. ✅ Vercel account created

## Step-by-Step Deployment

### 1. Prepare Your Code

Ensure your code is in a Git repository (GitHub, GitLab, or Bitbucket).

### 2. Create Vercel Project

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your Git repository
4. Vercel will auto-detect Next.js settings

### 3. Configure Environment Variables

In your Vercel project settings, go to **Settings → Environment Variables** and add:

```
NEYNAR_API_KEY=your_key_here
ALCHEMY_API_KEY=your_key_here
MESHY_API_KEY=your_key_here
SUPABASE_URL=your_url_here
SUPABASE_ANON_KEY=your_key_here
SUPABASE_SERVICE_ROLE_KEY=your_key_here
PINATA_API_KEY=your_key_here
PINATA_SECRET_KEY=your_key_here
RECEIVER_WALLET=0x...
WARPLETS_CONTRACT=0x6997065d3f3f037c81d2add5d0cf3b2e914b4e
COINGECKO_API_KEY=your_key_here (optional)
```

**Important**: 
- Set these for **Production**, **Preview**, and **Development** environments as needed
- `NEXT_PUBLIC_BASE_URL` is automatically set by Vercel to your deployment URL

### 4. Deploy

Click "Deploy" - Vercel will:
1. Install dependencies
2. Build your Next.js app
3. Deploy to production

### 5. Verify Deployment

1. Check deployment logs for any errors
2. Visit your Frame URL: `https://your-app.vercel.app/api/frame`
3. Test in Warpcast or Frames.js simulator

### 6. Share Your Frame

Post a cast in Farcaster with your Frame URL:
```
Check out my Warplet 3D generator! 🎨

[Embed: https://your-app.vercel.app/api/frame]
```

## Troubleshooting

### Build Errors

- Check that all dependencies are in `package.json`
- Verify TypeScript compilation passes locally (`npm run build`)

### Runtime Errors

- Check Vercel function logs in the dashboard
- Verify all environment variables are set correctly
- Ensure Supabase table exists and has correct schema

### Frame Not Loading

- Verify the Frame URL is accessible (visit in browser)
- Check that OG images are generating correctly
- Ensure CORS is not blocking requests

### API Errors

- Verify all API keys are correct and active
- Check API rate limits haven't been exceeded
- Review error logs in Vercel dashboard

## Post-Deployment

1. **Monitor**: Check Vercel analytics and logs
2. **Test**: Thoroughly test the full flow in Warpcast
3. **Optimize**: Monitor Meshy API usage and costs
4. **Scale**: Consider adding queue system (BullMQ) for high traffic

## Continuous Deployment

Vercel automatically deploys on every push to your main branch. For preview deployments, every branch gets its own URL.

## Environment-Specific Configuration

- **Production**: Use production API keys and database
- **Preview**: Can use test/staging keys
- **Development**: Use local `.env.local` file


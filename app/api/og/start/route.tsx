import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#1a1a1a',
            backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '60px',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              borderRadius: '20px',
              border: '2px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <div
              style={{
                fontSize: 72,
                fontWeight: 'bold',
                color: '#fff',
                marginBottom: 20,
                textAlign: 'center',
              }}
            >
              🎨 Warplet 3D Generator
            </div>
            <div
              style={{
                fontSize: 32,
                color: '#e0e0e0',
                textAlign: 'center',
                marginTop: 20,
              }}
            >
              Transform your Warplet NFT into an animated 3D model
            </div>
            <div
              style={{
                fontSize: 24,
                color: '#b0b0b0',
                textAlign: 'center',
                marginTop: 40,
              }}
            >
              Click to start • $10 ETH per generation
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    console.log(`${e.message}`);
    return new Response(`Failed to generate the image`, {
      status: 500,
    });
  }
}


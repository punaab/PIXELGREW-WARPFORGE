import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const modelUrl = searchParams.get('modelUrl') || '';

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
            backgroundImage: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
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
                fontSize: 80,
                marginBottom: 30,
              }}
            >
              ✅
            </div>
            <div
              style={{
                fontSize: 56,
                fontWeight: 'bold',
                color: '#fff',
                marginBottom: 20,
                textAlign: 'center',
              }}
            >
              Generation Complete!
            </div>
            <div
              style={{
                fontSize: 32,
                color: '#e0e0e0',
                textAlign: 'center',
                marginTop: 20,
              }}
            >
              Your animated 3D model is ready
            </div>
            <div
              style={{
                fontSize: 24,
                color: '#b0b0b0',
                textAlign: 'center',
                marginTop: 40,
              }}
            >
              View profile or download now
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


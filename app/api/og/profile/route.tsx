import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const count = searchParams.get('count') || '0';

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
                fontSize: 80,
                marginBottom: 30,
              }}
            >
              👤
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
              Your Profile
            </div>
            <div
              style={{
                fontSize: 48,
                color: '#e0e0e0',
                textAlign: 'center',
                marginTop: 30,
                backgroundColor: 'rgba(102, 126, 234, 0.3)',
                padding: '20px 40px',
                borderRadius: '15px',
                border: '2px solid rgba(102, 126, 234, 0.5)',
              }}
            >
              {count} Model{parseInt(count) !== 1 ? 's' : ''} Generated
            </div>
            <div
              style={{
                fontSize: 24,
                color: '#b0b0b0',
                textAlign: 'center',
                marginTop: 40,
              }}
            >
              Download your 3D models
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


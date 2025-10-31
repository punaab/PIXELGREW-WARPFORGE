import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const warpletId = searchParams.get('warpletId') || 'Unknown';
    const imageUrl = searchParams.get('imageUrl') || '';

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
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
              padding: '40px',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              borderRadius: '20px',
              marginRight: 40,
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={`Warplet #${warpletId}`}
                width={300}
                height={300}
                style={{
                  borderRadius: '15px',
                  border: '3px solid rgba(255, 255, 255, 0.3)',
                }}
              />
            ) : (
              <div
                style={{
                  width: 300,
                  height: 300,
                  backgroundColor: '#333',
                  borderRadius: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 48,
                }}
              >
                🎨
              </div>
            )}
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'center',
              padding: '40px',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              borderRadius: '20px',
            }}
          >
            <div
              style={{
                fontSize: 56,
                fontWeight: 'bold',
                color: '#fff',
                marginBottom: 20,
              }}
            >
              Warplet #{warpletId}
            </div>
            <div
              style={{
                fontSize: 32,
                color: '#e0e0e0',
                marginBottom: 30,
              }}
            >
              Ready to generate 3D model
            </div>
            <div
              style={{
                fontSize: 28,
                color: '#b0b0b0',
                backgroundColor: 'rgba(102, 126, 234, 0.3)',
                padding: '15px 30px',
                borderRadius: '10px',
                border: '2px solid rgba(102, 126, 234, 0.5)',
              }}
            >
              Cost: $10 ETH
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


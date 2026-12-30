import { ImageResponse } from 'next/og';

export const alt = 'Sysmis — Interactive System Design Practice';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0B0D12',
          backgroundImage:
            'radial-gradient(circle at 85% 20%, rgba(99, 102, 241, 0.22), transparent 45%), radial-gradient(circle at 15% 85%, rgba(16, 185, 129, 0.14), transparent 40%)',
          padding: '64px 72px',
          color: '#F8FAFC',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              backgroundColor: '#12151D',
              border: '2px solid #4338CA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 16,
              color: '#818CF8',
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            S
          </div>
          <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', color: '#E2E8F0' }}>
            Sysmis
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 960 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
              marginBottom: 24,
            }}
          >
            Learn System Design by building it visually.
          </div>
          <div
            style={{
              fontSize: 26,
              lineHeight: 1.4,
              color: '#94A3B8',
            }}
          >
            Interactive beginner starter puzzles, animated bottleneck walkthroughs, 60 interview problems, and instant deterministic grading.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div
            style={{
              display: 'flex',
              padding: '10px 20px',
              borderRadius: 999,
              backgroundColor: 'rgba(99, 102, 241, 0.16)',
              border: '1px solid rgba(129, 140, 248, 0.4)',
              color: '#C7D2FE',
              fontSize: 20,
              fontWeight: 600,
              marginRight: 16,
            }}
          >
            6 Starter Puzzles
          </div>
          <div
            style={{
              display: 'flex',
              padding: '10px 20px',
              borderRadius: 999,
              backgroundColor: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(52, 211, 153, 0.35)',
              color: '#A7F3D0',
              fontSize: 20,
              fontWeight: 600,
              marginRight: 16,
            }}
          >
            60 Design Problems
          </div>
          <div
            style={{
              display: 'flex',
              padding: '10px 20px',
              borderRadius: 999,
              backgroundColor: 'rgba(148, 163, 184, 0.12)',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              color: '#CBD5E1',
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            Zero-Config Grading
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

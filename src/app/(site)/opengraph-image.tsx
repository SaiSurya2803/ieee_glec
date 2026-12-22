import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { SITE_URL } from '@/lib/site-url';

export const alt = 'IEEE x GLEC — Dotted IEEE Logo Student Branch';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const svgPath = path.join(process.cwd(), 'public', 'brand', 'ieee-logo.svg');
  const rawSvg = fs.readFileSync(svgPath, 'utf8');
  const logoDataUri = `data:image/svg+xml;base64,${Buffer.from(rawSvg).toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0c0c0d',
          backgroundImage:
            'radial-gradient(rgba(78,165,219,0.22) 1.5px, transparent 1.5px)',
          backgroundSize: '20px 20px',
          padding: '56px 72px',
          color: '#ece9e3',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 20,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'rgba(236,233,227,0.68)',
          }}
        >
          <span>IEEE Student Branch</span>
          <span style={{ color: '#4ea5db' }}>Part of IEEE</span>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 28,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#f3f3f0',
              padding: '28px 42px',
              borderRadius: 4,
              border: '2px solid #00629B',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoDataUri} alt="IEEE logo" width={260} height={146} />
          </div>
          <div
            style={{
              fontSize: 112,
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 0.9,
              textTransform: 'uppercase',
              color: '#ece9e3',
            }}
          >
            IEEE x GLEC
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 20,
            color: 'rgba(236,233,227,0.58)',
            borderTop: '1px solid rgba(236,233,227,0.18)',
            paddingTop: 22,
          }}
        >
          <span>Engineering · Research · Community</span>
          <span>{new URL(SITE_URL).host}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}

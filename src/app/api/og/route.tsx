import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

function MusicNote({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
      <path d="M9 18V5l12-2v13M9 9l12-2" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const minutes = searchParams.get('m') || '25';
    const mode = searchParams.get('mode') || 'timer';
    
    const minutesNum = parseInt(minutes, 10);
    const isValidMinutes = minutesNum >= 1 && minutesNum <= 1440;
    
    if (!isValidMinutes) {
      return new Response('Invalid minutes parameter', { status: 400 });
    }

    // Format time display
    const formatTime = (totalMinutes: number) => {
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      
      if (hours === 0) return `${mins}min`;
      if (mins === 0) return `${hours}h`;
      return `${hours}h ${mins}m`;
    };

    const timeDisplay = formatTime(minutesNum);
    const modeCopy: Record<string, { title: string; subtitle: string; circle: string }> = {
      pomodoro: { title: 'Pomodoro Timer with Music', subtitle: '25/5 Work/Break Cycles', circle: '25/5' },
      classroom: { title: `${timeDisplay} Classroom Timer`, subtitle: 'Fullscreen - Projector Ready', circle: timeDisplay },
      fall: { title: `${timeDisplay} Fall Timer with Music`, subtitle: 'A Cozy Autumn Countdown', circle: timeDisplay },
      halloween: { title: `${timeDisplay} Halloween Timer`, subtitle: 'A Spooky Seasonal Countdown', circle: timeDisplay },
      christmas: { title: `${timeDisplay} Christmas Timer`, subtitle: 'A Festive Holiday Countdown', circle: timeDisplay },
      tabata: { title: 'Tabata Timer with Music', subtitle: 'Automatic Work / Rest Rounds', circle: '20/10' },
      seconds: { title: '30 Second Timer with Music', subtitle: 'Fast - Precise - Repeatable', circle: '30s' },
      mixer: { title: 'Ambient Noise Mixer', subtitle: 'Library · Rain · Café · Auto Fade-Out', circle: '8ch' },
      adhd: { title: 'ADHD Body Doubling Timer', subtitle: 'Short Sprints · Tasks · Gentle Chimes', circle: '15/5' },
      fasting: { title: '16:8 Fasting Timer', subtitle: 'Stages · No App · Private Local Log', circle: '16:8' },
      lofi: { title: 'Lo-Fi Pomodoro Studio', subtitle: 'Animated Scenes · Mixer · To-Do', circle: '25/5' },
      charades: { title: 'Charades Word Generator', subtitle: 'Big Word Cards · Tilt Play · Buzzer', circle: '60s' },
    };
    const selectedMode = modeCopy[mode];
    const title = selectedMode?.title ?? `${timeDisplay} Timer with Music`;
    const subtitle = selectedMode?.subtitle ?? 'Free Online Countdown';
    const circleLabel = selectedMode?.circle ?? timeDisplay;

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
            backgroundColor: '#ffffff',
            backgroundImage: 'linear-gradient(45deg, #f8fafc 25%, transparent 25%), linear-gradient(-45deg, #f8fafc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f8fafc 75%), linear-gradient(-45deg, transparent 75%, #f8fafc 75%)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
          }}
        >
          {/* Main Content Container */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'white',
              borderRadius: '24px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              padding: '60px',
              margin: '40px',
              border: '4px solid #e2e8f0',
            }}
          >
            {/* Timer Circle */}
            <div
              style={{
                width: '200px',
                height: '200px',
                borderRadius: '50%',
                border: '8px solid #3b82f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '40px',
                backgroundColor: '#eff6ff',
                position: 'relative',
              }}
            >
              <div
                style={{
                  fontSize: '48px',
                  fontWeight: 'bold',
                  color: '#1e40af',
                  fontFamily: 'monospace',
                }}
              >
                {circleLabel}
              </div>
              
              {/* Music Note Icon */}
              <div
                style={{
                  display: 'flex',
                  position: 'absolute',
                  top: '-10px',
                  right: '20px',
                  fontSize: '32px',
                  color: '#10b981',
                }}
              >
                <MusicNote size={32} />
              </div>
            </div>

            {/* Title */}
            <h1
              style={{
                fontSize: '56px',
                fontWeight: 'bold',
                color: '#1f2937',
                textAlign: 'center',
                marginBottom: '16px',
                lineHeight: 1.1,
              }}
            >
              {title}
            </h1>

            {/* Subtitle */}
            <p
              style={{
                fontSize: '28px',
                color: '#6b7280',
                textAlign: 'center',
                marginBottom: '32px',
              }}
            >
              {subtitle}
            </p>

            {/* Features */}
            <div
              style={{
                display: 'flex',
                gap: '24px',
                alignItems: 'center',
                fontSize: '20px',
                color: '#4b5563',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MusicNote />
                <span>Background Music</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span>Countdown Timer</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
                  <path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z" />
                </svg>
                <span>Free to Use</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              position: 'absolute',
              bottom: '20px',
              right: '20px',
              fontSize: '16px',
              color: '#9ca3af',
            }}
          >
            timerwithmusics.com
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (error) {
    console.error('Error generating OG image:', error);
    return new Response('Failed to generate image', { status: 500 });
  }
}

// Support both GET and POST methods
export { GET as POST };

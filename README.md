# Timer with Music 🎵

A modern, accessible online countdown timer with relaxing background music. Built with Next.js 15, TypeScript, Tailwind CSS, and designed for productivity and focus. Features dynamic routing, custom durations, and offline PWA capabilities.

## ✨ Features

### Core Functionality
- **Dynamic Timer Routes**: SEO-friendly URLs like `/timer/25-minutes-music`
- **Custom Duration Timer**: Set any duration from 1 minute to 24 hours
- **Preset Timers**: Quick access to common durations (1, 2, 5, 10, 15, 20, 25, 30 min)
- **Pomodoro Timer**: Full pomodoro technique support with customizable work/break intervals
- **Background Music**: Rain, ocean, café ambiance, and white noise with volume control
- **Visual Progress**: Animated progress ring with time display

### User Experience
- **Keyboard Shortcuts**: Space to start/pause, Ctrl+R to reset, Ctrl+N to skip (Pomodoro)
- **Browser Notifications**: Alerts when timer completes
- **Offline Support**: Works without internet connection (PWA)
- **Mobile Responsive**: Optimized for all device sizes
- **Accessibility**: Screen reader support, keyboard navigation, ARIA labels

### Technical Features
- **SEO Optimized**: Dynamic meta tags, structured data, Open Graph images
- **Progressive Web App**: Installable, offline-capable, app-like experience
- **Performance**: Core Web Vitals optimized, lazy loading, efficient caching
- **Type Safe**: Full TypeScript implementation

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- npm
- Docker (optional, for containerized deployment)

### Installation

#### Option 1: Local Development

```bash
# Clone the repository
git clone https://github.com/your-username/timer-with-music.git
cd timer-with-music

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:7000](http://localhost:7000) to view the app in development mode.

#### Option 2: Docker Deployment

**Quick Start (Recommended)**

```bash
# Clone the repository
git clone https://github.com/your-username/timer-with-music.git
cd timer-with-music

# Option 1: Use deployment script (recommended)
./scripts/deploy.sh start

# Option 2: Direct Docker Compose
docker-compose up -d
```

The application will be available at [http://localhost:7000](http://localhost:7000)

**Deployment Script Commands:**

```bash
# Start services
./scripts/deploy.sh start          # Development mode
./scripts/deploy.sh start prod     # Production with Nginx

# Manage services
./scripts/deploy.sh stop           # Stop all services
./scripts/deploy.sh restart        # Restart services
./scripts/deploy.sh logs           # View logs
./scripts/deploy.sh status         # Check status
./scripts/deploy.sh clean          # Clean up resources
```

**Manual Docker Build**

```bash
# Build the Docker image
docker build -t timer-with-music .

# Run the container
docker run -d \
  --name timer-with-music \
  -p 7000:3000 \
  --restart unless-stopped \
  timer-with-music
```

**Production Deployment with Nginx**

For production with reverse proxy and SSL:

```bash
# Start with production profile (includes Nginx)
docker-compose --profile production up -d

# Or use the development compose file
docker-compose -f docker-compose.dev.yml up -d
```

### Building for Production

```bash
# Build the application
npm run build

# Start production server
npm run start
```

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── timer/[slug]/      # Dynamic timer pages (e.g., /timer/5-minutes-music)
│   ├── timer/custom/      # Custom duration timer page
│   ├── pomodoro/          # Pomodoro timer page
│   ├── offline/           # Offline fallback page
│   ├── api/og/            # Dynamic OG image generation
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── timer.tsx         # Main timer component
│   ├── pomodoro-timer.tsx # Pomodoro functionality
│   ├── audio-controls.tsx # Audio management
│   └── pwa-install.tsx   # PWA installation prompt
├── hooks/                # Custom React hooks
│   └── useAudio.ts       # Audio management hook
├── lib/                  # Utilities and configurations
│   ├── store.ts          # Zustand state management
│   ├── audio.ts          # Web Audio API wrapper
│   └── structured-data.ts # SEO structured data
└── public/               # Static assets
    ├── audio/            # Background music files
    ├── sw.js            # Service worker
    └── icons/           # PWA icons
```

## 🎨 Customization

### Background Music System

The app uses a loop-based audio system that automatically repeats short audio files to match any timer duration (1 minute to 24 hours).

#### Current Audio Files

Located in `public/audio/`:
- `rain.mp3` - Gentle rainfall sounds
- `ocean-waves.mp3` - Calming ocean waves 
- `cafe-ambiance.mp3` - Coffee shop ambiance
- `white-noise.mp3` - White noise for focus

#### How Audio Looping Works

```javascript
// Audio files are set to loop automatically
audio.loop = true;

// Music plays continuously until timer ends
// 3-minute audio file can play for 2-hour timer
```

**Benefits:**
- ✅ **Any Duration**: Short audio files support timers of any length
- ✅ **Small File Size**: 3-10 minute files instead of hour-long tracks
- ✅ **Fast Loading**: Quick start with metadata preloading
- ✅ **Memory Efficient**: Single audio instance loops seamlessly

#### Adding New Background Sounds

**Step 1: Prepare Audio Files**

Recommended specifications:
```
Format: MP3
Bitrate: 128kbps (balance of quality/size)
Duration: 3-10 minutes (optimal for looping)
Content: Seamless loops (no obvious start/end)
```

Good audio types:
- 🌧️ **Nature sounds** (rain, forest, wind)
- ☕ **Ambient environments** (café, library, office)
- 🎵 **Lo-fi music** (gentle instrumental)
- 🔊 **Focus sounds** (brown noise, pink noise)

**Step 2: Add Files to Project**

```bash
# Add your audio files to the public directory
public/audio/forest.mp3
public/audio/piano.mp3
public/audio/brownoise.mp3
```

**Step 3: Update Configuration**

Edit `src/lib/audio.ts`:
```javascript
export const AUDIO_TRACKS: AudioTrack[] = [
  // Existing tracks...
  {
    id: 'rain',
    name: 'Rain Sounds',
    url: '/audio/rain.mp3',
  },
  // Add new tracks
  {
    id: 'forest',
    name: 'Forest Sounds',
    url: '/audio/forest.mp3',
  },
  {
    id: 'piano',
    name: 'Soft Piano',
    url: '/audio/piano.mp3',
  },
  {
    id: 'brownoise',
    name: 'Brown Noise',
    url: '/audio/brownoise.mp3',
  },
];
```

**Step 4: Update Type Definitions**

Edit `src/lib/store.ts`:
```javascript
export type SoundID = 
  | 'rain' 
  | 'ocean' 
  | 'cafe' 
  | 'white'
  | 'forest'    // Add new IDs
  | 'piano'
  | 'brownoise'
  | 'none';
```

**Step 5: Test Your Audio**

```bash
npm run dev
# Navigate to http://localhost:7000
# Your new sounds will appear in the audio controls
```

#### Audio System Features

**Automatic Management:**
- **Preloading**: Audio metadata loads on app start
- **Fade Effects**: Smooth fade in/out transitions
- **Volume Control**: User-adjustable volume (0-100%)
- **Pause/Resume**: Syncs with timer state
- **Memory Cleanup**: Automatic resource management

**Browser Compatibility:**
- **Autoplay Policy**: Handles browser restrictions
- **Error Handling**: Graceful fallback for failed loads  
- **Mobile Support**: Works on iOS and Android
- **Offline Ready**: Cached audio plays offline

#### File Size Guidelines

| Duration | File Size | Use Case |
|----------|-----------|----------|
| 1-2 min  | 1-2 MB   | Simple loops (rain, white noise) |
| 3-5 min  | 3-5 MB   | Environment sounds (café, forest) |
| 5-10 min | 5-10 MB  | Music tracks (lo-fi, ambient) |

**💡 Pro Tip**: Keep files under 10MB for fast loading. The loop system makes longer files unnecessary!

### Styling

The app uses Tailwind CSS with a custom design system. Key files:
- `src/app/globals.css` - Global styles and CSS custom properties
- `tailwind.config.js` - Tailwind configuration
- `src/components/ui/` - Reusable UI components

## 📊 Performance

The app is optimized for Core Web Vitals:
- **LCP**: < 2.5s through optimized images and critical CSS
- **CLS**: < 0.1 with stable layouts and proper sizing
- **INP**: < 200ms with efficient event handlers

## ♿ Accessibility

- **WCAG 2.1 AA Compliant**: Proper contrast ratios, keyboard navigation
- **Screen Reader Support**: ARIA labels, live regions, semantic HTML
- **Keyboard Navigation**: Full functionality without mouse
- **Reduced Motion**: Respects user preferences for animations

## 🔧 Configuration

### Environment Variables

```env
# Production environment
NODE_ENV=production

# Enable headers for production builds
ENABLE_HEADERS=true

# Server port (default: 7000)
PORT=7000
```

### PWA Configuration

PWA settings can be modified in:
- `src/app/manifest.ts` - Web app manifest
- `public/sw.js` - Service worker configuration

## 📱 Browser Support

- **Modern Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS Safari 14+, Android Chrome 90+
- **Progressive Enhancement**: Graceful degradation for older browsers

## 🚀 Deployment

### Docker (Recommended for Self-hosting)

**Quick Deployment:**

```bash
# Clone and start with Docker Compose
git clone https://github.com/your-username/timer-with-music.git
cd timer-with-music
docker-compose up -d
```

**Production Deployment:**

```bash
# Production deployment with Nginx reverse proxy
docker-compose --profile production up -d

# Custom configuration
docker-compose -f docker-compose.dev.yml up -d
```

**Container Management:**

```bash
# View logs
docker-compose logs -f timer-with-music

# Stop services
docker-compose down

# Rebuild after code changes
docker-compose up -d --build
```

**Docker Features:**
- 🐳 **Multi-stage build** for optimized image size
- 🔒 **Non-root user** for security
- 🏥 **Health checks** built-in
- 📦 **Standalone mode** for efficient deployment
- 🔄 **Automatic restart** on failure

### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Cloud Platforms

The app supports various deployment platforms:

**Container Platforms:**
- Docker Hub, AWS ECR, Google Container Registry
- Any platform supporting Docker containers

**Cloud Providers:**
- Vercel (recommended for Next.js)
- Netlify
- Render
- DigitalOcean App Platform
- Railway

**Self-hosted:**
- VPS with Docker support
- Kubernetes clusters
- Traditional web hosting with Node.js support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful UI components
- [Lucide React](https://lucide.dev/) for the icon set
- [Zustand](https://github.com/pmndrs/zustand) for state management
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework

## 🔄 Recent Updates

### v1.3.0 - Production Optimization & Docker Enhancement
- ✅ **Production Ready**: Optimized standalone builds with proper static file serving
- ✅ **Docker Improvements**: Multi-stage builds, security enhancements, health checks
- ✅ **Performance Optimizations**: Reduced bundle size, improved Core Web Vitals
- ✅ **HTTPS Security**: Enhanced security headers and CSP configuration
- ✅ **Audio System**: Improved reliability and browser compatibility
- ✅ **Pomodoro Timer**: Fixed settings save functionality and state management

### Previous Updates

#### v1.2.0 - Dynamic Routing & Next.js 15 Support
- ✅ **Fixed Dynamic Routes**: All timer URLs now work correctly (e.g., `/timer/5-minutes-music`)
- ✅ **Next.js 15 Compatibility**: Updated to support async params and latest features
- ✅ **SEO Improvements**: Dynamic metadata generation for all timer pages
- ✅ **Route Structure**: Changed from `[minutes]-minutes-music` to `[slug]` for better URL handling

## 🛠️ Troubleshooting

### Common Issues

**Build or Deployment Issues**
- Ensure Node.js 20+ is installed
- Run `npm run verify` to check deployment readiness
- Check Docker logs: `docker logs <container-name>`
- Verify environment variables are set correctly

**Timer or Audio Issues**
- Clear browser cache and localStorage
- Check browser console for JavaScript errors
- Ensure browser allows audio autoplay (user interaction required)
- Verify internet connection for audio streaming

**Performance Issues**
- Use production build: `npm run build && npm start`
- Enable hardware acceleration in browser
- Check for browser extensions that might interfere
- Monitor memory usage in browser dev tools

## Security-focused deployment

Use `Dockerfile.security` for the audited, non-root production build:

```bash
docker build -f Dockerfile.security -t timer-with-music:security .
```

This build uses the committed lockfile, checks production dependencies before running dependency lifecycle scripts, and stops on high or critical npm audit findings. Moderate findings still require review; a passing audit is not a guarantee that bundled framework code or operating-system packages are vulnerability-free. The base image is pinned by digest and must be reviewed and refreshed deliberately when security updates are released.

For Dokploy, select the Dockerfile build type, `Dockerfile.security` as the file, and `.` as the build context. Updating repository files alone does not change an application configured to use Nixpacks. Confirm the running image and dependency versions after every release, rather than relying only on a successful source checkout.

Before public access, run an isolated browser smoke test covering timer start, pause and reset, audio selection and playback, and static assets. Keep automatic deployment disabled and the application's desired replica count at zero while a release is held for review.

Runtime restrictions are separate from the Dockerfile: configure a read-only root filesystem, a writable `/tmp` tmpfs, dropped Linux capabilities, no-new-privileges, and CPU, memory and process limits in the deployment service. Preserve those settings in the deployment controller; a one-off service update may be overwritten by a later deployment. The image runs as UID/GID `1000:1000` and exposes port `3000`; publish test instances only on loopback, without host-directory mounts.

Do not restore an unreviewed previous image automatically after a security incident. Preserve evidence separately and explicitly approve the replacement image before restoring service.

### Persistent isolation configuration

`compose.security.yml` records the runtime restrictions independently of one-off container commands. It is a held, isolated deployment: zero replicas by default, no published ports, no host-directory mounts, Traefik discovery disabled, and an internal network without a default external route. It is not an override for the legacy `docker-compose.yml`; do not merge the two files. Use Docker Compose mode, not a Swarm stack, and verify the effective policy after recreating containers.

After building and reviewing the image above, test it explicitly:

```bash
export TWM_IMAGE="$(docker image inspect timer-with-music:security --format '{{.Id}}')"
docker compose --env-file /dev/null -p timer-security -f compose.security.yml config --quiet
docker compose --env-file /dev/null -p timer-security -f compose.security.yml up -d --scale app=1 --wait --wait-timeout 60
docker compose --env-file /dev/null -p timer-security -f compose.security.yml exec -T app node --input-type=module < scripts/verify-isolation.mjs
docker compose --env-file /dev/null -p timer-security -f compose.security.yml up -d --force-recreate --scale app=1 --wait --wait-timeout 60
docker compose --env-file /dev/null -p timer-security -f compose.security.yml exec -T app node --input-type=module < scripts/verify-isolation.mjs
docker compose --env-file /dev/null -p timer-security -f compose.security.yml up -d --scale app=0
```

`TWM_IMAGE` must identify a reviewed immutable image ID or registry digest, not a moving tag. No pull or build occurs in this Compose file. The verification script asserts non-root identity, empty capability sets, no-new-privileges, seccomp filtering, read-only application files, writable but non-executable temporary storage, process/CPU/memory limits, no default IPv4 route, working pages/audio, and all eight Open Graph image variants without external assets. It exits nonzero if a check fails and should only run inside a disposable test container. If any command fails, keep public routing disabled and stop the test instance explicitly.

The Open Graph route draws its icons locally so that generating a sharing image does not need an external emoji or font CDN. Browser-loaded third-party services are separate from server egress controls. A `noexec` mount blocks direct executable launches but does not stop an interpreter from executing supplied code; these controls do not replace dependency patching or a host integrity investigation.

Keep the previous Dokploy Application paused and automatic deployment disabled when adopting this Compose entry point. Do not deploy this service through the old Application button: it does not apply this Compose policy. The base configuration remains fail-closed; only the separately reviewed `compose.public.yml` overlay requests one instance and `unless-stopped` recovery after a Docker restart.

On the deployment host, save the reviewed local image ID in the ignored `.env.security-release` file and use the guarded operator script:

```bash
printf 'TWM_IMAGE=%s\n' "$TWM_IMAGE" > .env.security-release
bash scripts/security-compose.sh validate
bash scripts/security-compose.sh verify
bash scripts/security-compose.sh pause
bash scripts/security-compose.sh status
```

The script rejects moving tags, ignores an inherited `TWM_IMAGE` override, and never publishes a port. `verify` runs in a separate Compose project, recreates its test container, repeats isolation checks, and scales that test project back to zero on exit. The default action is `status`. Updating the image requires an explicitly reviewed immutable ID and rerunning validation.

### Approved public routing

Only after explicit release approval, `bash scripts/security-compose.sh validate-public` validates the public overlay and `bash scripts/security-compose.sh start` starts one healthy instance. `bash scripts/security-compose.sh pause` returns it to zero. The overlay changes only the replica count, restart policy, and private backend DNS alias; all base isolation limits remain active, with no host port publishing.

On this VPS the deployment directory is `/opt/timerwithmusic-secure`. `deploy/traefik-timerwithmusic-secure.yml` routes only `timerwithmusics.com` and `www.timerwithmusics.com` through the existing HTTPS proxy to the private backend. Its distinct router names and explicit priority keep the old, paused Application routes from taking over. The original routing file is retained; the new file belongs in `/etc/dokploy/traefik/dynamic/` after internal checks pass. Do not change the proxy's other routes or restart the shared proxy as part of this deployment.

Install the two `deploy/timerwithmusic-proxy-link.*` units in `/etc/systemd/system/`, run `systemctl daemon-reload`, and enable `timerwithmusic-proxy-link.timer` with `systemctl enable --now timerwithmusic-proxy-link.timer`. The oneshot service invokes the fixed-name, idempotent `scripts/ensure-proxy-network.sh` every 30 seconds. It attaches the existing `dokploy-traefik` container only to this application's internal network, with a lower gateway priority, and repairs that link if the proxy is later recreated. It never starts the application or restarts the proxy. A full proxy recreation test should not be performed on a shared live VPS merely to test this timer.

After routing is installed, verify both public HTTPS hostnames, the direct origin with certificate validation, HTTP-to-HTTPS redirects, page/static/audio requests, and browser timer controls. Save release evidence outside the repository. If release validation fails, pause the new instance; do not bring back an unreviewed previous image.

The `sucrase` override removes the obsolete standalone `glob` dependency chain. Production and development dependency audits must be recorded separately. Framework-vendored packages without version metadata are outside ordinary lockfile audit coverage: the retained bundled `glob` reference was traced to the framework's file-tracing analyzer, and the application source contains no direct `glob` calls. This is a scoped exposure review, not a claim that all bundled framework or operating-system code is vulnerability-free.

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-username/timer-with-music/issues) page
2. Create a new issue with detailed information
3. Include browser version, device type, and steps to reproduce

---

**Timer with Music** - Built with ❤️ for productivity and focus

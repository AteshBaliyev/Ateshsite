'use client';

import { useEffect, useRef, useState, useCallback, type FormEvent } from 'react';
import {
  ENCRYPTED_STORY,
  type DecryptedStoryPayload,
} from '@/lib/private-story-payload';

type HeartParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  kind: 'ambient' | 'converge' | 'burst';
  targetX?: number;
  targetY?: number;
  color: string;
};

type RippleWave = {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
};

const HEART_COLORS = ['#E11D48', '#FF2E55', '#FB7185', '#BE123C', '#FF4D6D'];

function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ə/g, 'e')
    .replace(/ğ/g, 'g')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/\s+/g, '');
}

function buildPassphrase(name: string, color: string, luckyNumber: string, zodiac: string): string {
  const n = normalizeAnswer(name);
  let c = normalizeAnswer(color);
  if (c === 'red') c = 'qirmizi';
  const num = normalizeAnswer(luckyNumber);
  let z = normalizeAnswer(zodiac);
  if (z === 'capricorn') z = 'oglaq';
  return `${n}|${c}|${num}|${z}`;
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function decryptStory(passphrase: string): Promise<DecryptedStoryPayload> {
  if (!window.crypto?.subtle) {
    throw new Error('Web Crypto unavailable');
  }
  const saltBytes = base64ToBytes(ENCRYPTED_STORY.salt);
  const ivBytes = base64ToBytes(ENCRYPTED_STORY.iv);
  const cipherBytes = base64ToBytes(ENCRYPTED_STORY.ciphertext);

  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const aesKey = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: ENCRYPTED_STORY.iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const plainBuffer = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivBytes.buffer as ArrayBuffer },
    aesKey,
    cipherBytes.buffer as ArrayBuffer
  );

  return JSON.parse(new TextDecoder().decode(plainBuffer)) as DecryptedStoryPayload;
}

async function decryptBinaryAsset(
  url: string,
  passphrase: string,
  mimeType: string
): Promise<string> {
  const res = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
  if (!res.ok) {
    throw new Error('Asset fetch failed');
  }
  const raw = new Uint8Array(await res.arrayBuffer());
  if (raw.byteLength < 29) {
    throw new Error('Invalid asset envelope');
  }
  // Binary layout: [16 bytes salt][12 bytes iv][ciphertext + 16-byte GCM tag]
  const saltBytes = raw.slice(0, 16);
  const ivBytes = raw.slice(16, 28);
  const cipherBytes = raw.slice(28);

  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const aesKey = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: ENCRYPTED_STORY.iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const plainBuffer = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivBytes.buffer as ArrayBuffer },
    aesKey,
    cipherBytes.buffer as ArrayBuffer
  );

  const blob = new Blob([plainBuffer], { type: mimeType });
  return URL.createObjectURL(blob);
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  alpha: number,
  color: string,
  glow = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = size * 0.85;
  }
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.72);
  ctx.bezierCurveTo(s * 1.18, s * 0.02, s * 1.24, -s * 0.96, 0, -s * 0.34);
  ctx.bezierCurveTo(-s * 1.24, -s * 0.96, -s * 1.18, s * 0.02, 0, s * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function HeartIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function RevealBlock({
  children,
  className = '',
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-7 scale-[0.97]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function ElapsedTimer({
  startIso,
  heading,
  units,
}: {
  startIso: string;
  heading: string;
  units: DecryptedStoryPayload['timerUnits'];
}) {
  const [parts, setParts] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const startMs = new Date(startIso).getTime();
    const update = () => {
      const diff = Math.max(0, Date.now() - startMs);
      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      setParts({ days, hours, minutes, seconds });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [startIso]);

  const items = [
    { value: String(parts.days), label: units.days },
    { value: String(parts.hours).padStart(2, '0'), label: units.hours },
    { value: String(parts.minutes).padStart(2, '0'), label: units.minutes },
    { value: String(parts.seconds).padStart(2, '0'), label: units.seconds },
  ];

  return (
    <div className="rounded-3xl border border-[#FF2E55]/25 bg-[#1a070b]/55 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.45)] text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#FB7185] mb-2">
        01.12.2026
      </p>
      <h2 className="font-[family-name:var(--font-private-serif)] text-2xl sm:text-3xl text-[#FFF5F5] mb-6">
        {heading}
      </h2>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#E11D48]/30 bg-[#0d0507]/75 py-3.5 px-2 sm:py-4 sm:px-3"
          >
            <div className="font-[family-name:var(--font-private-serif)] text-2xl sm:text-4xl font-semibold text-[#FFF5F5] tabular-nums drop-shadow-[0_0_16px_rgba(255,46,85,0.4)]">
              {item.value}
            </div>
            <div className="text-[10px] sm:text-xs uppercase tracking-wider text-[#F2D5D9]/75 mt-1">
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PrivateStoryGate() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<HeartParticle[]>([]);
  const wavesRef = useRef<RippleWave[]>([]);
  const heroVisibleRef = useRef(false);

  const [name, setName] = useState('');
  const [color, setColor] = useState('');
  const [luckyNumber, setLuckyNumber] = useState('');
  const [zodiac, setZodiac] = useState('');

  const [unlocking, setUnlocking] = useState(false);
  const [gateMelting, setGateMelting] = useState(false);
  const [story, setStory] = useState<DecryptedStoryPayload | null>(null);
  const [showHeroTitle, setShowHeroTitle] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [shaking, setShaking] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  const [photoUrls, setPhotoUrls] = useState<Record<number, string>>({});
  const [photosLoading, setPhotosLoading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const blobUrlsRef = useRef<string[]>([]);

  const revokeAllBlobUrls = useCallback(() => {
    for (const url of blobUrlsRef.current) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore revoke errors
      }
    }
    blobUrlsRef.current = [];
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2800);
  }, []);

  useEffect(() => {
    const handleBeforeUnload = () => {
      revokeAllBlobUrls();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
      revokeAllBlobUrls();
    };
  }, [revokeAllBlobUrls]);

  // Close lightbox on Escape & lock background scroll while open
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex]);

  // 30-second cooldown countdown after 5 failed attempts
  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const id = window.setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownLeft]);

  // Spawn 3-5 rising heart particles at click/tap coordinates
  const spawnTapHearts = useCallback((clientX: number, clientY: number) => {
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 34;
      particlesRef.current.push({
        x: clientX + spread * 0.4,
        y: clientY + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -1.8 - Math.random() * 1.8,
        size: 10 + Math.random() * 11,
        alpha: 0.95,
        rotation: (Math.random() - 0.5) * 0.5,
        vRot: (Math.random() - 0.5) * 0.03,
        life: 0,
        maxLife: 55 + Math.random() * 35,
        kind: 'burst',
        color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      });
    }
  }, []);

  // Trigger dramatic 4-edge converging heart burst on unlock
  const triggerUnlockBurst = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;
    const cy = h / 2;
    const count = Math.min(72, Math.max(44, Math.floor((w + h) / 28)));

    for (let i = 0; i < count; i++) {
      const edge = i % 4;
      let startX = 0;
      let startY = 0;
      if (edge === 0) {
        startX = -20 - Math.random() * 80;
        startY = Math.random() * h;
      } else if (edge === 1) {
        startX = w + 20 + Math.random() * 80;
        startY = Math.random() * h;
      } else if (edge === 2) {
        startX = Math.random() * w;
        startY = -20 - Math.random() * 80;
      } else {
        startX = Math.random() * w;
        startY = h + 20 + Math.random() * 80;
      }

      const targetOffsetX = (Math.random() - 0.5) * 60;
      const targetOffsetY = (Math.random() - 0.5) * 40;

      particlesRef.current.push({
        x: startX,
        y: startY,
        vx: 0,
        vy: 0,
        size: 10 + Math.random() * 18,
        alpha: 0.92,
        rotation: (Math.random() - 0.5) * 0.7,
        vRot: (Math.random() - 0.5) * 0.03,
        life: 0,
        maxLife: 78 + Math.random() * 26,
        kind: 'converge',
        targetX: cx + targetOffsetX,
        targetY: cy + targetOffsetY,
        color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      });
    }

    window.setTimeout(() => {
      wavesRef.current.push({
        x: cx,
        y: cy,
        radius: 16,
        maxRadius: Math.max(w, h) * 0.55,
        alpha: 0.75,
      });
      wavesRef.current.push({
        x: cx,
        y: cy,
        radius: 8,
        maxRadius: Math.max(w, h) * 0.36,
        alpha: 0.55,
      });
      // Celebratory center bloom
      for (let i = 0; i < 20; i++) {
        const angle = (Math.PI * 2 * i) / 20 + Math.random() * 0.25;
        const speed = 1.6 + Math.random() * 2.8;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          size: 11 + Math.random() * 14,
          alpha: 0.95,
          rotation: (Math.random() - 0.5) * 0.4,
          vRot: (Math.random() - 0.5) * 0.03,
          life: 0,
          maxLife: 75 + Math.random() * 35,
          kind: 'burst',
          color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
        });
      }
      heroVisibleRef.current = true;
      setShowHeroTitle(true);
    }, 820);
  }, []);

  // 60fps HTML5 Canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Seed gentle ambient hearts
    const ambientCount = Math.min(26, Math.max(14, Math.floor(width / 46)));
    for (let i = 0; i < ambientCount; i++) {
      particlesRef.current.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.22 - Math.random() * 0.38,
        size: 8 + Math.random() * 14,
        alpha: 0.1 + Math.random() * 0.16,
        rotation: (Math.random() - 0.5) * 0.5,
        vRot: (Math.random() - 0.5) * 0.006,
        life: 0,
        maxLife: 1,
        kind: 'ambient',
        color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      });
    }

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw expanding heart ripple waves
      for (let i = wavesRef.current.length - 1; i >= 0; i--) {
        const wave = wavesRef.current[i];
        wave.radius += 6.5;
        wave.alpha *= 0.945;
        if (wave.alpha < 0.015 || wave.radius > wave.maxRadius) {
          wavesRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(255, 46, 85, ${wave.alpha})`;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#FF2E55';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw heart particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        if (p.kind === 'ambient') {
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.vRot;
          if (p.y < -28) {
            p.y = height + 24;
            p.x = Math.random() * width;
          }
          if (p.x < -28) p.x = width + 24;
          if (p.x > width + 28) p.x = -24;
          drawHeart(ctx, p.x, p.y, p.size, p.rotation, p.alpha, p.color, false);
        } else if (p.kind === 'converge') {
          p.life += 1;
          const tx = p.targetX ?? width / 2;
          const ty = p.targetY ?? height / 2;
          const ease = 0.068;
          p.x += (tx - p.x) * ease;
          p.y += (ty - p.y) * ease;
          p.rotation += p.vRot;
          const progress = p.life / p.maxLife;
          const alpha = progress > 0.72 ? p.alpha * (1 - (progress - 0.72) / 0.28) : p.alpha;
          drawHeart(ctx, p.x, p.y, p.size, p.rotation, alpha, p.color, true);
          if (p.life >= p.maxLife) {
            particlesRef.current.splice(i, 1);
          }
        } else {
          p.life += 1;
          p.x += p.vx;
          p.y += p.vy;
          p.vy -= 0.015;
          p.vx *= 0.99;
          p.rotation += p.vRot;
          const alpha = p.alpha * (1 - p.life / p.maxLife);
          drawHeart(ctx, p.x, p.y, p.size, p.rotation, alpha, p.color, true);
          if (p.life >= p.maxLife) {
            particlesRef.current.splice(i, 1);
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleGlobalPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!story) return;
      spawnTapHearts(e.clientX, e.clientY);
    },
    [story, spawnTapHearts]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || unlocking) return;

    setErrorMsg('');
    setUnlocking(true);

    try {
      let passphrase = buildPassphrase(name, color, luckyNumber, zodiac);
      const decrypted = await decryptStory(passphrase);

      setFailCount(0);
      setGateMelting(true);

      // Decrypt encrypted memory photos strictly in browser memory after unlock
      if (decrypted.featuredMemory?.photos?.length) {
        const photos = decrypted.featuredMemory.photos;
        const passForAssets = passphrase;
        passphrase = '';
        setPhotosLoading(true);
        void (async () => {
          const nextUrls: Record<number, string> = {};
          try {
            await Promise.all(
              photos.map(async (photo, idx) => {
                const objUrl = await decryptBinaryAsset(photo.url, passForAssets, photo.mimeType);
                blobUrlsRef.current.push(objUrl);
                nextUrls[idx] = objUrl;
              })
            );
            setPhotoUrls(nextUrls);
          } catch {
            // Keep graceful placeholder if network fails
          } finally {
            setPhotosLoading(false);
          }
        })();
      } else {
        passphrase = '';
      }

      // Kick off heart convergence right as gate card melts out
      window.setTimeout(() => {
        setStory(decrypted);
        triggerUnlockBurst();
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }, 360);
    } catch {
      const nextFails = failCount + 1;
      setFailCount(nextFails);
      setErrorMsg('Görünür, bu səhifə sənin üçün deyil...');
      setShaking(true);
      window.setTimeout(() => setShaking(false), 520);

      if (nextFails >= 5) {
        setCooldownLeft(30);
        setFailCount(0);
      }
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div
      onPointerDown={handleGlobalPointerDown}
      className="relative min-h-[100dvh] w-full overflow-x-hidden text-[#FFF5F5] select-none sm:select-auto"
      style={{
        background:
          'radial-gradient(circle at 50% 18%, rgba(225,29,72,0.16) 0%, rgba(26,7,11,0.96) 44%, #0D0507 100%)',
      }}
    >
      {/* Subtle 60fps floating & burst hearts canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />

      {/* Ambient crimson glow orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 w-80 h-80 rounded-full bg-[#E11D48]/15 blur-[110px] z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-[-80px] right-[-60px] w-96 h-96 rounded-full bg-[#FF2E55]/12 blur-[120px] z-0"
      />

      <style>{`
        @keyframes private-shake {
          0%, 100% { transform: translateX(0); }
          18% { transform: translateX(-8px); }
          36% { transform: translateX(8px); }
          54% { transform: translateX(-6px); }
          72% { transform: translateX(6px); }
          90% { transform: translateX(-2px); }
        }
        .animate-private-shake {
          animation: private-shake 0.48s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }
        @keyframes private-heartbeat {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 12px rgba(255,46,85,0.45)); }
          18% { transform: scale(1.16); filter: drop-shadow(0 0 26px rgba(255,46,85,0.85)); }
          34% { transform: scale(1.03); }
          52% { transform: scale(1.12); filter: drop-shadow(0 0 22px rgba(255,46,85,0.75)); }
        }
        .animate-private-heartbeat {
          animation: private-heartbeat 2.1s ease-in-out infinite;
        }
        @keyframes private-sparkle {
          0%, 100% { transform: scale(0.82) translateY(0); opacity: 0.45; }
          50% { transform: scale(1.18) translateY(-5px); opacity: 0.95; }
        }
        .animate-private-sparkle {
          animation: private-sparkle 2.8s ease-in-out infinite;
        }
      `}</style>

      {/* ==================== LOCKED GATE SCREEN ==================== */}
      {!story && (
        <div className="relative z-10 min-h-[100dvh] w-full flex items-center justify-center px-4 py-10">
          <div
            className={`w-full max-w-[410px] rounded-3xl border border-[#FF2E55]/25 bg-[#1a070b]/60 backdrop-blur-2xl p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.65)] transition-all duration-500 ease-out ${
              gateMelting ? 'opacity-0 scale-95 blur-sm pointer-events-none' : 'opacity-100 scale-100'
            } ${shaking ? 'animate-private-shake' : ''}`}
          >
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#FF2E55]/35 bg-[#E11D48]/12 text-[#FB7185] text-[10px] font-semibold uppercase tracking-[0.26em] mb-4">
                <HeartIcon className="w-3 h-3 text-[#FF2E55]" />
                <span>A PRIVATE LITTLE STORY</span>
              </div>
              <h1 className="font-[family-name:var(--font-private-serif)] text-3xl sm:text-4xl font-semibold text-[#FFF5F5] tracking-tight">
                Özəl Giriş
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm text-[#F2D5D9]/80 leading-relaxed">
                Bu səhifə yalnız bir nəfər üçün xüsusi hazırlanıb. İçəri daxil olmaq üçün kiçik detalları təsdiqlə.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5" autoComplete="off">
              <div>
                <label htmlFor="gate-q1" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#F2D5D9]/80 mb-1.5">
                  1. Adın?
                </label>
                <input
                  id="gate-q1"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={cooldownLeft > 0 || unlocking}
                  placeholder="Cavabını yaz..."
                  className="w-full rounded-xl border border-[#FF2E55]/25 bg-[#0D0507]/75 px-4 py-3 text-sm text-[#FFF5F5] placeholder-[#F2D5D9]/35 outline-none focus:border-[#FF2E55] focus:ring-2 focus:ring-[#E11D48]/25 transition disabled:opacity-50"
                />
              </div>

              <div>
                <label htmlFor="gate-q2" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#F2D5D9]/80 mb-1.5">
                  2. Sevimli rəngin?
                </label>
                <input
                  id="gate-q2"
                  type="text"
                  required
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  disabled={cooldownLeft > 0 || unlocking}
                  placeholder="Cavabını yaz..."
                  className="w-full rounded-xl border border-[#FF2E55]/25 bg-[#0D0507]/75 px-4 py-3 text-sm text-[#FFF5F5] placeholder-[#F2D5D9]/35 outline-none focus:border-[#FF2E55] focus:ring-2 focus:ring-[#E11D48]/25 transition disabled:opacity-50"
                />
              </div>

              <div>
                <label htmlFor="gate-q3" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#F2D5D9]/80 mb-1.5">
                  3. Uğurlu rəqəmin?
                </label>
                <input
                  id="gate-q3"
                  type="text"
                  inputMode="numeric"
                  required
                  value={luckyNumber}
                  onChange={(e) => setLuckyNumber(e.target.value)}
                  disabled={cooldownLeft > 0 || unlocking}
                  placeholder="Cavabını yaz..."
                  className="w-full rounded-xl border border-[#FF2E55]/25 bg-[#0D0507]/75 px-4 py-3 text-sm text-[#FFF5F5] placeholder-[#F2D5D9]/35 outline-none focus:border-[#FF2E55] focus:ring-2 focus:ring-[#E11D48]/25 transition disabled:opacity-50"
                />
              </div>

              <div>
                <label htmlFor="gate-q4" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#F2D5D9]/80 mb-1.5">
                  4. Bürcün?
                </label>
                <input
                  id="gate-q4"
                  type="text"
                  required
                  value={zodiac}
                  onChange={(e) => setZodiac(e.target.value)}
                  disabled={cooldownLeft > 0 || unlocking}
                  placeholder="Cavabını yaz..."
                  className="w-full rounded-xl border border-[#FF2E55]/25 bg-[#0D0507]/75 px-4 py-3 text-sm text-[#FFF5F5] placeholder-[#F2D5D9]/35 outline-none focus:border-[#FF2E55] focus:ring-2 focus:ring-[#E11D48]/25 transition disabled:opacity-50"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/45 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-200 text-center"
                >
                  {errorMsg}
                  {cooldownLeft > 0 && (
                    <span className="block mt-1 font-semibold text-rose-300">
                      Yenidən cəhd üçün gözlə: {cooldownLeft} saniyə
                    </span>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={cooldownLeft > 0 || unlocking}
                className="mt-2 w-full rounded-xl py-3.5 px-5 font-semibold text-sm text-[#FFF5F5] bg-gradient-to-r from-[#BE123C] via-[#E11D48] to-[#FF2E55] shadow-[0_6px_28px_rgba(225,29,72,0.45)] hover:shadow-[0_8px_36px_rgba(255,46,85,0.65)] hover:brightness-110 active:scale-[0.985] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {cooldownLeft > 0
                  ? `Gözlə (${cooldownLeft}s)`
                  : unlocking
                  ? 'Açılır...'
                  : 'Səhifəni Aç'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== UNLOCKED STORY EXPERIENCE ==================== */}
      {story && (
        <div className="relative z-10 w-full">
          {/* HERO SCREEN */}
          <section className="min-h-[100dvh] w-full flex flex-col items-center justify-center px-5 text-center relative">
            <div
              className={`transition-all duration-1000 ease-out max-w-3xl mx-auto ${
                showHeroTitle
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-6 scale-95'
              }`}
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#E11D48]/15 border border-[#FF2E55]/40 text-[#FF2E55] mb-6 shadow-[0_0_28px_rgba(255,46,85,0.35)]">
                <HeartIcon className="w-6 h-6 animate-private-heartbeat" />
              </div>

              <h1
                className="font-[family-name:var(--font-private-serif)] text-4xl sm:text-6xl md:text-7xl font-semibold text-[#FFF5F5] leading-[1.12] tracking-tight"
                style={{
                  textShadow: '0 0 36px rgba(255, 46, 85, 0.45), 0 0 12px rgba(225, 29, 72, 0.3)',
                }}
              >
                {story.heroTitle}
              </h1>

              <p className="mt-5 text-xs sm:text-sm md:text-base tracking-[0.14em] text-[#F2D5D9]/85 font-light">
                {story.heroSubtitle}
              </p>
            </div>

            <div
              className={`absolute bottom-8 left-1/2 -translate-x-1/2 transition-opacity duration-1000 delay-500 ${
                showHeroTitle ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <a
                href="#story-start"
                className="inline-flex flex-col items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#F2D5D9]/70 hover:text-[#FFF5F5] transition animate-bounce"
              >
                <span>{story.scrollHint}</span>
              </a>
            </div>
          </section>

          {/* SCROLLABLE STORY SECTIONS */}
          <div id="story-start" className="max-w-2xl mx-auto px-4 sm:px-6 pb-24 space-y-12 sm:space-y-16">
            {/* SECTION A: LIVE TIMER */}
            <RevealBlock>
              <ElapsedTimer
                startIso={story.timerStartIso}
                heading={story.timerHeading}
                units={story.timerUnits}
              />
            </RevealBlock>

            {/* SECTION B: 6 STORY CARDS */}
            <div className="space-y-6 sm:space-y-8">
              {story.cards.map((card, idx) => (
                <RevealBlock key={card.label} delayMs={idx * 40}>
                  <article className="relative rounded-3xl border border-[#FF2E55]/22 bg-[#1a070b]/55 backdrop-blur-xl p-6 sm:p-8 shadow-[0_18px_55px_rgba(0,0,0,0.42)] hover:border-[#FF2E55]/45 transition-colors">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E11D48]/15 border border-[#FF2E55]/30 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FB7185]">
                        {card.label}
                      </span>

                      {card.deleteButtonLabel && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (card.deleteToast) showToast(card.deleteToast);
                          }}
                          className="text-[11px] px-2.5 py-1 rounded-lg border border-[#F2D5D9]/18 text-[#F2D5D9]/55 hover:border-[#FF2E55]/45 hover:text-[#FB7185] transition cursor-pointer shrink-0"
                        >
                          {card.deleteButtonLabel}
                        </button>
                      )}
                    </div>

                    <h3 className="font-[family-name:var(--font-private-serif)] text-2xl sm:text-3xl font-semibold text-[#FFF5F5] leading-snug mb-3">
                      {card.title}
                    </h3>

                    {card.body && (
                      <p className="text-sm sm:text-[15px] text-[#F2D5D9]/90 leading-[1.8] font-normal">
                        {card.body}
                      </p>
                    )}

                    {card.badges && card.badges.length > 0 && (
                      <div className="flex items-center gap-3 mt-5">
                        {card.badges.map((b, bi) => {
                          const isHighlighted = b === card.highlightBadge;
                          return (
                            <div key={b} className="flex items-center gap-3">
                              <span
                                className={`inline-flex items-center justify-center w-10 h-10 rounded-xl font-[family-name:var(--font-private-serif)] text-lg font-semibold border transition ${
                                  isHighlighted
                                    ? 'bg-gradient-to-br from-[#E11D48] to-[#FF2E55] border-[#FF2E55] text-[#FFF5F5] shadow-[0_0_20px_rgba(255,46,85,0.5)]'
                                    : 'bg-[#0D0507]/70 border-[#F2D5D9]/20 text-[#F2D5D9]/80'
                                }`}
                              >
                                {b}
                              </span>
                              {bi < card.badges!.length - 1 && (
                                <span className="text-[#FB7185]/45 text-lg">·</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {card.bullets && card.bullets.length > 0 && (
                      <ul className="space-y-3 mt-2">
                        {card.bullets.map((line) => (
                          <li
                            key={line}
                            className="flex items-start gap-3 text-sm sm:text-[15px] text-[#F2D5D9]/92 leading-relaxed"
                          >
                            <HeartIcon className="w-3.5 h-3.5 text-[#FF2E55] shrink-0 mt-1.5" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </RevealBlock>
              ))}
            </div>

            {/* SECTION B2: FEATURED MEMORY 07 WITH ENCRYPTED POLAROID PHOTOS */}
            {story.featuredMemory && (
              <RevealBlock>
                <article className="relative rounded-3xl border border-[#FF2E55]/40 bg-gradient-to-br from-[#2a0912]/80 via-[#1a070b]/75 to-[#120508]/85 backdrop-blur-2xl p-6 sm:p-9 shadow-[0_24px_70px_rgba(0,0,0,0.55),0_0_45px_rgba(225,29,72,0.16)] overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#FF2E55]/18 blur-[80px]"
                  />

                  <div className="relative z-10">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E11D48]/20 border border-[#FF2E55]/45 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FDA4AF] mb-4 shadow-[0_0_18px_rgba(225,29,72,0.25)]">
                      <HeartIcon className="w-3 h-3 text-[#FF2E55]" />
                      <span>{story.featuredMemory.label}</span>
                    </span>

                    <h2 className="font-[family-name:var(--font-private-serif)] text-2xl sm:text-4xl font-semibold text-[#FFF5F5] leading-snug mb-4">
                      {story.featuredMemory.title}
                    </h2>

                    <div className="space-y-4">
                      {story.featuredMemory.paragraphs.map((p, pi) => (
                        <p
                          key={pi}
                          className="text-sm sm:text-[15px] text-[#F2D5D9]/92 leading-[1.82] font-normal"
                        >
                          {p}
                        </p>
                      ))}
                    </div>

                    {/* Mini badges */}
                    <div className="flex flex-wrap items-center gap-2 mt-5 mb-7">
                      {story.featuredMemory.badges.map((badge) => (
                        <span
                          key={badge}
                          className="inline-flex items-center px-3 py-1 rounded-full bg-[#E11D48]/14 border border-[#FF2E55]/35 text-[11px] font-medium text-[#FFE4E6] tracking-wide"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>

                    {/* 2 Romantic Polaroid / Film Memory Frames */}
                    {story.featuredMemory.photos.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-7 pt-2 sm:px-1">
                        {story.featuredMemory.photos.map((photo, idx) => {
                          const blobUrl = photoUrls[idx];
                          const tiltClass =
                            idx % 2 === 0
                              ? 'sm:-rotate-2 sm:hover:rotate-0'
                              : 'sm:rotate-2 sm:hover:rotate-0';
                          return (
                            <RevealBlock key={photo.url} delayMs={120 + idx * 140}>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!blobUrl) return;
                                  spawnTapHearts(e.clientX, e.clientY);
                                  setLightboxIndex(idx);
                                }}
                                onContextMenu={(e) => e.preventDefault()}
                                aria-label={photo.caption}
                                className={`group w-full text-left rounded-2xl border border-[#F2D5D9]/30 bg-gradient-to-b from-[#FFF5F5]/[0.14] via-[#F2D5D9]/[0.08] to-[#FFF5F5]/[0.13] backdrop-blur-xl p-2.5 pb-4 sm:p-3 sm:pb-5 shadow-[0_20px_50px_rgba(0,0,0,0.55),0_0_28px_rgba(225,29,72,0.18)] hover:shadow-[0_26px_60px_rgba(0,0,0,0.65),0_0_40px_rgba(255,46,85,0.32)] transition-all duration-500 ease-out sm:hover:scale-[1.03] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FF2E55]/60 select-none ${tiltClass}`}
                                style={{ WebkitUserSelect: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
                              >
                                <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#140609] border border-[#FFF5F5]/12">
                                  {blobUrl ? (
                                    <>
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={blobUrl}
                                        alt=""
                                        draggable={false}
                                        onContextMenu={(e) => e.preventDefault()}
                                        className="w-full h-full object-cover object-[50%_28%] transition-transform duration-700 ease-out group-hover:scale-[1.04] pointer-events-none select-none"
                                        style={{
                                          WebkitUserSelect: 'none',
                                          userSelect: 'none',
                                          WebkitTouchCallout: 'none',
                                        }}
                                      />
                                      {/* Transparent shield blocks long-press save & drag */}
                                      <span
                                        aria-hidden="true"
                                        className="absolute inset-0 z-10"
                                        onContextMenu={(e) => e.preventDefault()}
                                      />
                                    </>
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#23090f] via-[#170609] to-[#23090f]">
                                      <HeartIcon
                                        className={`w-7 h-7 text-[#FF2E55]/50 ${
                                          photosLoading ? 'animate-pulse' : ''
                                        }`}
                                      />
                                    </div>
                                  )}
                                </div>

                                <p className="mt-3 px-1 text-center font-[family-name:var(--font-private-serif)] italic text-[15px] sm:text-base text-[#FFF5F5]/95 tracking-wide">
                                  {photo.caption}
                                </p>
                              </button>
                            </RevealBlock>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </article>
              </RevealBlock>
            )}

            {/* SECTION C: MEMORABLE QUOTES */}
            <RevealBlock>
              <section className="space-y-5 pt-4">
                <div className="text-center mb-6">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#FB7185]">
                    Sitatlar
                  </span>
                  <h2 className="font-[family-name:var(--font-private-serif)] text-3xl sm:text-4xl font-semibold text-[#FFF5F5] mt-1">
                    {story.quotesHeading}
                  </h2>
                </div>

                <div className="space-y-4">
                  {story.quotes.map((q) => (
                    <div
                      key={q.text}
                      className="rounded-3xl rounded-tl-md border border-[#FF2E55]/25 bg-gradient-to-br from-[#23090f]/80 to-[#140609]/80 backdrop-blur-xl p-5 sm:p-6 shadow-[0_14px_40px_rgba(0,0,0,0.38)]"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FB7185]">
                          {q.date}
                        </span>
                        <span className="text-[11px] italic text-[#F2D5D9]/60">
                          {q.context}
                        </span>
                      </div>
                      <p className="font-[family-name:var(--font-private-serif)] text-xl sm:text-2xl text-[#FFF5F5] leading-snug">
                        “{q.text}”
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </RevealBlock>

            {/* SECTION D: FINAL SCREEN */}
            <RevealBlock>
              <section className="pt-10 pb-8 text-center space-y-6">
                <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#FF2E55]/60 to-transparent mx-auto" />

                <h2 className="font-[family-name:var(--font-private-serif)] text-3xl sm:text-5xl font-semibold text-[#FFF5F5] leading-tight">
                  {story.finalTitle}
                </h2>

                <p className="text-sm sm:text-base text-[#F2D5D9]/88 leading-[1.85] max-w-xl mx-auto">
                  {story.finalBody}
                </p>

                <div className="pt-4 flex flex-col items-center gap-4">
                  <HeartIcon className="w-11 h-11 text-[#FF2E55] animate-private-heartbeat" />
                  <p className="font-[family-name:var(--font-private-serif)] italic text-2xl sm:text-3xl text-[#FFF5F5]/95">
                    {story.finalTagline}
                  </p>
                  <p className="text-sm tracking-[0.18em] text-[#FB7185] font-medium pt-1">
                    {story.signature}
                  </p>
                </div>
              </section>
            </RevealBlock>
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX FOR ENCRYPTED MEMORY PHOTOS */}
      {lightboxIndex !== null && story?.featuredMemory?.photos[lightboxIndex] && photoUrls[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={story.featuredMemory.photos[lightboxIndex].caption}
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIndex(null);
          }}
          onContextMenu={(e) => e.preventDefault()}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-8 bg-[#090204]/92 backdrop-blur-2xl select-none"
          style={{ WebkitUserSelect: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex(null);
            }}
            aria-label="Bağla"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 w-10 h-10 rounded-full border border-[#F2D5D9]/30 bg-[#1a070b]/80 text-[#FFF5F5] hover:border-[#FF2E55] hover:text-[#FB7185] transition flex items-center justify-center text-lg cursor-pointer"
          >
            ✕
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full flex flex-col items-center"
          >
            {/* Glowing corner heart sparkles */}
            <HeartIcon className="pointer-events-none absolute -top-5 -left-3 sm:-left-6 w-5 h-5 text-[#FF2E55] animate-private-sparkle drop-shadow-[0_0_12px_rgba(255,46,85,0.8)]" />
            <HeartIcon
              className="pointer-events-none absolute -top-6 right-2 sm:-right-4 w-4 h-4 text-[#FB7185] animate-private-sparkle drop-shadow-[0_0_10px_rgba(251,113,133,0.8)]"
            />
            <HeartIcon
              className="pointer-events-none absolute bottom-10 -left-2 sm:-left-6 w-4 h-4 text-[#FB7185] animate-private-sparkle drop-shadow-[0_0_10px_rgba(251,113,133,0.8)]"
            />
            <HeartIcon
              className="pointer-events-none absolute bottom-6 -right-2 sm:-right-6 w-5 h-5 text-[#E11D48] animate-private-sparkle drop-shadow-[0_0_12px_rgba(225,29,72,0.8)]"
            />

            <div className="relative rounded-2xl border border-[#F2D5D9]/35 bg-gradient-to-b from-[#FFF5F5]/[0.14] via-[#F2D5D9]/[0.08] to-[#FFF5F5]/[0.12] backdrop-blur-xl p-2.5 pb-4 sm:p-4 sm:pb-6 shadow-[0_30px_90px_rgba(0,0,0,0.8),0_0_60px_rgba(225,29,72,0.3)] max-w-full">
              <div className="relative overflow-hidden rounded-xl bg-[#0D0507]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrls[lightboxIndex]}
                  alt=""
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  className="max-h-[72dvh] w-auto max-w-full object-contain rounded-xl pointer-events-none select-none"
                  style={{ WebkitUserSelect: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 z-10"
                  onContextMenu={(e) => e.preventDefault()}
                />
              </div>
              <p className="mt-3.5 text-center font-[family-name:var(--font-private-serif)] italic text-lg sm:text-xl text-[#FFF5F5]">
                {story.featuredMemory.photos[lightboxIndex].caption}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* EASTER EGG TOAST */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl border border-[#FF2E55]/50 bg-[#1a070b]/95 backdrop-blur-xl text-[#FFF5F5] text-xs sm:text-sm font-medium shadow-[0_12px_36px_rgba(225,29,72,0.4)] whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}

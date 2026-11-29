import { useEffect, useState } from 'react';

export default function TrustGauge({ score = 0, size = 46, dark = false }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    let frameId;
    const duration = 680;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(safeScore * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [safeScore]);

  const strokeWidth = size >= 60 ? 4.5 : 3.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  const trackStroke = dark ? 'rgba(248, 245, 240, 0.2)' : 'rgba(27, 67, 50, 0.14)';
  const valueStroke = dark
    ? '#D4A373'
    : safeScore >= 85
      ? '#1B4332'
      : '#9C5E2D';
  const textColor = dark ? '#F8F5F0' : '#171614';

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
      title={`Trust Score: ${safeScore}/100`}
    >
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackStroke}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={valueStroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.12s linear' }}
        />
      </svg>
      <span
        style={{
          position: 'absolute',
          fontFamily: 'var(--font-mono)',
          fontSize: size >= 64 ? '18px' : size < 44 ? '11px' : '12.5px',
          fontWeight: 700,
          color: textColor,
        }}
      >
        {animatedScore}
      </span>
    </div>
  );
}

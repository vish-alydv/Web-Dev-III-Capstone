export default function TrustGauge({ score = 0, size = 46, dark = false }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const strokeWidth = size >= 60 ? 4.5 : 3.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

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
        {safeScore}
      </span>
    </div>
  );
}

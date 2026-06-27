// components/PressureGauge.tsx
'use client';

type Props = {
  // 0-100, where higher = more pressure/stress, lower = more ease
  value: number;
  label?: string;
  size?: number;
};

export default function PressureGauge({ value, label, size = 180 }: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = size / 2 - 14;
  const circumference = Math.PI * radius; // half circle
  const offset = circumference - (clamped / 100) * circumference;

  const color =
    clamped < 35 ? '#5B8C7E' : clamped < 65 ? '#E8A845' : '#C75D4D';

  const word = clamped < 35 ? 'Easy' : clamped < 65 ? 'Steady' : 'High';

  return (
    <div className="flex flex-col items-center" style={{ width: size }}>
      <svg
        width={size}
        height={size / 2 + 20}
        viewBox={`0 0 ${size} ${size / 2 + 20}`}
        role="img"
        aria-label={`Pressure level: ${word}`}
      >
        <path
          d={`M 14 ${size / 2} A ${radius} ${radius} 0 0 1 ${size - 14} ${size / 2}`}
          fill="none"
          strokeWidth={12}
          strokeLinecap="round"
          className="gauge-track"
        />
        <path
          d={`M 14 ${size / 2} A ${radius} ${radius} 0 0 1 ${size - 14} ${size / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="gauge-fill"
        />
        <text
          x={size / 2}
          y={size / 2 - 6}
          textAnchor="middle"
          className="font-mono"
          fontSize={size * 0.16}
          fill="#FEFBF6"
        >
          {Math.round(clamped)}
        </text>
        <text
          x={size / 2}
          y={size / 2 + 16}
          textAnchor="middle"
          fontSize={size * 0.075}
          fill={color}
          fontWeight={600}
        >
          {word}
        </text>
      </svg>
      {label && <p className="text-xs text-muted mt-1 tracking-wide uppercase">{label}</p>}
    </div>
  );
}

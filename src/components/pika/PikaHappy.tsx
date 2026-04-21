import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

interface PikaProps {
  size?: number;
  width?: number;
  height?: number;
  color?: string;
}

/**
 * Pika mascot — happy pose.
 * Used on efficiency wins, successful saves, milestones.
 * Eyes are arc-shaped (^_^), paws raised slightly.
 */
export function PikaHappy({ size = 80, width, height }: PikaProps) {
  const s = size;
  const w = width ?? s;
  const h = height ?? s;
  return (
    <Svg width={w} height={h} viewBox="0 0 100 100">
      {/* Body */}
      <Ellipse
        cx="50"
        cy="65"
        rx="28"
        ry="22"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2.5"
      />
      {/* Arms raised */}
      <Ellipse
        cx="24"
        cy="58"
        rx="7"
        ry="10"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2"
        transform="rotate(-30 24 58)"
      />
      <Ellipse
        cx="76"
        cy="58"
        rx="7"
        ry="10"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2"
        transform="rotate(30 76 58)"
      />
      {/* Head */}
      <Circle cx="50" cy="40" r="26" fill="#F5E6C8" stroke={tokens.color.text} strokeWidth="2.5" />
      {/* Ears */}
      <Ellipse
        cx="30"
        cy="20"
        rx="10"
        ry="13"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2.5"
      />
      <Ellipse
        cx="70"
        cy="20"
        rx="10"
        ry="13"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2.5"
      />
      <Ellipse cx="30" cy="20" rx="6" ry="9" fill="#F0C4B4" />
      <Ellipse cx="70" cy="20" rx="6" ry="9" fill="#F0C4B4" />
      {/* Happy arc eyes */}
      <Path
        d="M 33 40 Q 40 34 47 40"
        stroke={tokens.color.text}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d="M 53 40 Q 60 34 67 40"
        stroke={tokens.color.text}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {/* Nose */}
      <Ellipse cx="50" cy="47" rx="4" ry="3" fill={tokens.color.accent} />
      {/* Big happy smile */}
      <Path
        d="M 38 53 Q 50 63 62 53"
        stroke={tokens.color.text}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Cheeks */}
      <Ellipse cx="35" cy="50" rx="8" ry="5" fill="#F4A99A" opacity="0.55" />
      <Ellipse cx="65" cy="50" rx="8" ry="5" fill="#F4A99A" opacity="0.55" />
      {/* Sparkle */}
      <Path
        d="M 82 15 L 84 10 L 86 15 L 91 17 L 86 19 L 84 24 L 82 19 L 77 17 Z"
        fill={tokens.color.warning}
      />
    </Svg>
  );
}

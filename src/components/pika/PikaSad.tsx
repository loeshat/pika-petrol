import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

interface PikaProps {
  size?: number;
  width?: number;
  height?: number;
  color?: string;
}

/**
 * Pika mascot — sad/concerned pose.
 * Used on error screens, broken chains, cost spikes.
 * Eyes droopy, mouth turned down, small tear.
 */
export function PikaSad({ size = 80, width, height }: PikaProps) {
  const s = size;
  const w = width ?? s;
  const h = height ?? s;
  return (
    <Svg width={w} height={h} viewBox="0 0 100 100">
      {/* Body — slightly hunched */}
      <Ellipse
        cx="50"
        cy="66"
        rx="27"
        ry="22"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2.5"
      />
      {/* Head */}
      <Circle cx="50" cy="42" r="26" fill="#F5E6C8" stroke={tokens.color.text} strokeWidth="2.5" />
      {/* Ears — slightly drooped */}
      <Ellipse
        cx="30"
        cy="22"
        rx="10"
        ry="13"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2.5"
        transform="rotate(-8 30 22)"
      />
      <Ellipse
        cx="70"
        cy="22"
        rx="10"
        ry="13"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2.5"
        transform="rotate(8 70 22)"
      />
      <Ellipse cx="30" cy="22" rx="6" ry="9" fill="#F0C4B4" transform="rotate(-8 30 22)" />
      <Ellipse cx="70" cy="22" rx="6" ry="9" fill="#F0C4B4" transform="rotate(8 70 22)" />
      {/* Droopy eyes */}
      <Circle cx="40" cy="42" r="7" fill="white" stroke={tokens.color.text} strokeWidth="2" />
      <Circle cx="60" cy="42" r="7" fill="white" stroke={tokens.color.text} strokeWidth="2" />
      {/* Pupils looking down */}
      <Circle cx="40" cy="44" r="4" fill={tokens.color.text} />
      <Circle cx="60" cy="44" r="4" fill={tokens.color.text} />
      <Circle cx="41" cy="42" r="1.5" fill="white" />
      <Circle cx="61" cy="42" r="1.5" fill="white" />
      {/* Sad brow */}
      <Path
        d="M 33 35 Q 40 38 47 35"
        stroke={tokens.color.text}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d="M 53 35 Q 60 38 67 35"
        stroke={tokens.color.text}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Nose */}
      <Ellipse cx="50" cy="50" rx="4" ry="3" fill={tokens.color.primary} />
      {/* Sad mouth */}
      <Path
        d="M 42 57 Q 50 53 58 57"
        stroke={tokens.color.text}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      {/* Tear */}
      <Path d="M 62 50 Q 63 54 62 56 Q 61 54 62 50" fill="#A8C8E8" opacity="0.8" />
      {/* Cheeks */}
      <Ellipse cx="35" cy="52" rx="7" ry="4" fill="#F4A99A" opacity="0.3" />
      <Ellipse cx="65" cy="52" rx="7" ry="4" fill="#F4A99A" opacity="0.3" />
    </Svg>
  );
}

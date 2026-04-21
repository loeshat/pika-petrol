import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

interface PikaProps {
  size?: number;
  width?: number;
  height?: number;
  color?: string;
}

/**
 * Pika mascot — neutral/resting pose.
 * A simple, round alpine pika with big eyes and soft cheeks.
 * Cottagecore cartoony style — thick rounded outlines, soft colours.
 */
export function PikaNeutral({ size = 80, width, height, color = tokens.color.primary }: PikaProps) {
  const s = size;
  const w = width ?? s;
  const h = height ?? s;
  return (
    <Svg width={w} height={h} viewBox="0 0 100 100">
      {/* Body */}
      <Ellipse
        cx="50"
        cy="62"
        rx="28"
        ry="24"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2.5"
      />
      {/* Head */}
      <Circle cx="50" cy="42" r="26" fill="#F5E6C8" stroke={tokens.color.text} strokeWidth="2.5" />
      {/* Ears */}
      <Ellipse
        cx="30"
        cy="22"
        rx="10"
        ry="13"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2.5"
      />
      <Ellipse
        cx="70"
        cy="22"
        rx="10"
        ry="13"
        fill="#F5E6C8"
        stroke={tokens.color.text}
        strokeWidth="2.5"
      />
      {/* Inner ears */}
      <Ellipse cx="30" cy="22" rx="6" ry="9" fill="#F0C4B4" />
      <Ellipse cx="70" cy="22" rx="6" ry="9" fill="#F0C4B4" />
      {/* Eyes */}
      <Circle cx="40" cy="40" r="7" fill="white" stroke={tokens.color.text} strokeWidth="2" />
      <Circle cx="60" cy="40" r="7" fill="white" stroke={tokens.color.text} strokeWidth="2" />
      {/* Pupils */}
      <Circle cx="41.5" cy="40.5" r="4" fill={tokens.color.text} />
      <Circle cx="61.5" cy="40.5" r="4" fill={tokens.color.text} />
      {/* Eye shine */}
      <Circle cx="43" cy="38.5" r="1.5" fill="white" />
      <Circle cx="63" cy="38.5" r="1.5" fill="white" />
      {/* Nose */}
      <Ellipse cx="50" cy="48" rx="4" ry="3" fill={color} />
      {/* Mouth */}
      <Path
        d="M 46 52 Q 50 56 54 52"
        stroke={tokens.color.text}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      {/* Cheek blush */}
      <Ellipse cx="35" cy="50" rx="7" ry="4" fill="#F4A99A" opacity="0.4" />
      <Ellipse cx="65" cy="50" rx="7" ry="4" fill="#F4A99A" opacity="0.4" />
    </Svg>
  );
}

import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';

/**
 * chansTV logo: a puffy pink TV with kitty ears and a happy face, plus the
 * "chansTV" wordmark. A darker copy is drawn offset underneath (the
 * "extrusion") and the body uses a top-lit gradient, so it reads as a small
 * 3D toy. Drawn in SVG so it stays crisp at any size.
 */
export const CHANS_PINK = '#FF4F9A';
export const CHANS_PINK_DEEP = '#D6327A';
export const CHANS_PINK_LIGHT = '#FF8CC0';
export const CHANS_PINK_SOFT = '#FFB3D1';
export const CHANS_CREAM = '#FFF0F6';
export const CHANS_PLUM = '#4A1D3A';
export const CHANS_YELLOW = '#FFD84D';

const BODY_SHAPES = (fill: string, earFill = fill) => (
  <>
    <Path d="M14 40 L22 6 L46 28 Z" fill={earFill} strokeLinejoin="round" />
    <Path d="M86 40 L78 6 L54 28 Z" fill={earFill} strokeLinejoin="round" />
    <Rect x="6" y="22" width="88" height="70" rx="24" fill={fill} />
    <Rect x="24" y="89" width="14" height="8" rx="4" fill={fill} />
    <Rect x="62" y="89" width="14" height="8" rx="4" fill={fill} />
  </>
);

/** Icon artwork in a 100×100 box (needs the gradient defs from `ChansDefs`). */
export const ChansKittyTV = () => (
  <G>
    {/* 3D extrusion: darker copy, nudged down-right */}
    <G transform="translate(2.5 4)">{BODY_SHAPES(CHANS_PINK_DEEP)}</G>
    {/* main body, lit from the top */}
    {BODY_SHAPES('url(#chansBody)', 'url(#chansBody)')}
    <Path d="M22 32 L25 15 L37 27 Z" fill={CHANS_PINK_SOFT} />
    <Path d="M78 32 L75 15 L63 27 Z" fill={CHANS_PINK_SOFT} />
    {/* glossy highlight */}
    <Rect x="16" y="25" width="40" height="4" rx="2" fill="#FFFFFF" opacity={0.45} />
    {/* screen, inset with an inner shadow lip */}
    <Rect x="15" y="31" width="70" height="52" rx="17" fill={CHANS_PINK_DEEP} />
    <Rect x="15" y="33" width="70" height="50" rx="17" fill="url(#chansScreen)" />
    {/* face */}
    <Ellipse cx="37" cy="54" rx="4.2" ry="5.4" fill={CHANS_PLUM} />
    <Ellipse cx="63" cy="54" rx="4.2" ry="5.4" fill={CHANS_PLUM} />
    <Circle cx="38.4" cy="52.2" r="1.4" fill="#FFFFFF" />
    <Circle cx="64.4" cy="52.2" r="1.4" fill="#FFFFFF" />
    <Circle cx="28" cy="65" r="4.6" fill={CHANS_PINK_SOFT} />
    <Circle cx="72" cy="65" r="4.6" fill={CHANS_PINK_SOFT} />
    <Path d="M47.5 62 L52.5 62 L50 65 Z" fill={CHANS_PINK} strokeLinejoin="round" />
    <Path
      d="M44.5 67 Q47.5 71 50 67.5 Q52.5 71 55.5 67"
      stroke={CHANS_PLUM}
      strokeWidth="1.8"
      strokeLinecap="round"
      fill="none"
    />
    <Path
      d="M18 59 L27 60.5 M18 66 L26 65 M82 59 L73 60.5 M82 66 L74 65"
      stroke={CHANS_PLUM}
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* sparkle */}
    <Path
      d="M88 2 L90.2 7.8 L96 10 L90.2 12.2 L88 18 L85.8 12.2 L80 10 L85.8 7.8 Z"
      fill={CHANS_YELLOW}
    />
  </G>
);

export const ChansDefs = () => (
  <Defs>
    <LinearGradient id="chansBody" x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor={CHANS_PINK_LIGHT} />
      <Stop offset="0.55" stopColor={CHANS_PINK} />
      <Stop offset="1" stopColor={CHANS_PINK} />
    </LinearGradient>
    <LinearGradient id="chansScreen" x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor="#FFFFFF" />
      <Stop offset="1" stopColor={CHANS_CREAM} />
    </LinearGradient>
  </Defs>
);

export const CHANS_LOGO_VB_W = 360;
export const CHANS_LOGO_VB_H = 100;

interface LogoProps {
  width: number;
  height: number;
  /** `icon` draws only the kitty TV (for tight square slots). */
  variant?: 'full' | 'icon';
}

export const ChansLogo = ({ width, height, variant = 'full' }: LogoProps) =>
  variant === 'icon' ? (
    <Svg width={width} height={height} viewBox="0 0 100 100" accessibilityLabel="chansTV">
      <ChansDefs />
      <ChansKittyTV />
    </Svg>
  ) : (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${CHANS_LOGO_VB_W} ${CHANS_LOGO_VB_H}`}
      accessibilityLabel="chansTV"
    >
      <ChansDefs />
      <ChansKittyTV />
      {/* wordmark with a deep-pink drop layer for a raised 3D look */}
      <SvgText x="110" y="75" fontSize="54" fontWeight="900" letterSpacing="-1" fill={CHANS_PINK_DEEP}>
        chansTV
      </SvgText>
      <SvgText x="108" y="72" fontSize="54" fontWeight="900" letterSpacing="-1">
        <TSpan fill={CHANS_PLUM}>chans</TSpan>
        <TSpan fill={CHANS_PINK}>TV</TSpan>
      </SvgText>
    </Svg>
  );

/** Kept so existing imports keep working. */
export const FlickLogo = ChansLogo;

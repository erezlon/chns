import { memo, useEffect, useRef } from 'react';
import { useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  CHANS_LOGO_VB_H,
  CHANS_LOGO_VB_W,
  ChansLogo,
} from '@/src/components/FlickLogo';

/** How long the intro runs before `onDrawEnd` fires. */
export const TOTAL_MS = 1400;
/** When the loading copy under the logo may appear. */
export const WORD_REVEAL_MS = 900;

const LOGO_WIDTH_RATIO = 0.62;
const LOGO_MAX_WIDTH = 380;

export const splashLogoSize = (windowWidth: number) => {
  const width = Math.min(windowWidth * LOGO_WIDTH_RATIO, LOGO_MAX_WIDTH);
  return { width, height: width * (CHANS_LOGO_VB_H / CHANS_LOGO_VB_W) };
};

interface Props {
  onDrawEnd: () => void;
}

/**
 * 3D intro: the logo flips in on its Y axis with perspective, lands with a
 * springy bounce, then keeps gently floating and tilting like a toy on a shelf.
 * A soft shadow on the "floor" shrinks as it rises to sell the depth.
 */
export const ChansSplashLogo = memo(function ChansSplashLogo({ onDrawEnd }: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const { width, height } = splashLogoSize(windowWidth);
  const spin = useSharedValue(-540);
  const scale = useSharedValue(0.3);
  const float = useSharedValue(0);
  const onDrawEndRef = useRef(onDrawEnd);
  onDrawEndRef.current = onDrawEnd;

  useEffect(() => {
    const done = () => onDrawEndRef.current();
    spin.value = withTiming(
      0,
      { duration: TOTAL_MS - 200, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) runOnJS(done)();
      },
    );
    scale.value = withSpring(1, { damping: 9, stiffness: 90 });
    float.value = withDelay(
      TOTAL_MS,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1300, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      ),
    );
  }, [spin, scale, float]);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { translateY: -10 * float.value },
      { rotateY: `${spin.value + (float.value - 0.5) * 16}deg` },
      { rotateX: `${(float.value - 0.5) * 10}deg` },
      { scale: scale.value },
    ],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    opacity: 0.18 + 0.1 * (1 - float.value),
    transform: [{ scaleX: (0.85 - 0.12 * float.value) * scale.value }],
  }));

  return (
    <Animated.View
      accessible
      accessibilityLabel="chansTV"
      pointerEvents="none"
      style={{ alignItems: 'center', width, height: height + 30 }}
    >
      <Animated.View style={[{ width, height }, logoStyle]}>
        <ChansLogo width={width} height={height} />
      </Animated.View>
      <Animated.View
        style={[
          {
            marginTop: 14,
            width: width * 0.7,
            height: 14,
            borderRadius: 999,
            backgroundColor: '#D6327A',
          },
          shadowStyle,
        ]}
      />
    </Animated.View>
  );
});

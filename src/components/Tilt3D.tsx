import { forwardRef, useImperativeHandle, type ReactNode } from 'react';
import type { GestureResponderEvent, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const MAX_TILT_DEG = 14;
const SPRING = { damping: 12, stiffness: 180 };

export interface Tilt3DHandle {
  /** Lean toward the touch point (pass the press-in event). */
  pressIn: (e: GestureResponderEvent) => void;
  /** Spring back flat. */
  pressOut: () => void;
  /** Lift forward while focused (TV remote). */
  setFocused: (focused: boolean) => void;
}

interface Tilt3DProps {
  width: number;
  height: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Wraps a card so it tilts in 3D perspective toward the finger on press and
 * floats forward with a pink glow when focused. Pure transforms on the UI
 * thread (Reanimated), no extra native modules.
 */
export const Tilt3D = forwardRef<Tilt3DHandle, Tilt3DProps>(function Tilt3D(
  { width, height, children, style },
  ref,
) {
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  const scale = useSharedValue(1);
  const lift = useSharedValue(0);

  useImperativeHandle(ref, () => ({
    pressIn: (e) => {
      const nx = Math.min(1, Math.max(0, e.nativeEvent.locationX / width)) - 0.5;
      const ny = Math.min(1, Math.max(0, e.nativeEvent.locationY / height)) - 0.5;
      ry.value = withSpring(nx * 2 * MAX_TILT_DEG, SPRING);
      rx.value = withSpring(-ny * 2 * MAX_TILT_DEG, SPRING);
      scale.value = withSpring(0.96, SPRING);
    },
    pressOut: () => {
      rx.value = withSpring(0, SPRING);
      ry.value = withSpring(0, SPRING);
      scale.value = withSpring(1, SPRING);
    },
    setFocused: (focused) => {
      lift.value = withSpring(focused ? 1 : 0, SPRING);
      rx.value = withSpring(focused ? 8 : 0, SPRING);
    },
  }));

  const animatedStyle = useAnimatedStyle(() => ({
    shadowOpacity: 0.25 + 0.2 * lift.value,
    shadowRadius: 6 + 10 * lift.value,
    shadowOffset: { width: 0, height: 4 + 8 * lift.value },
    elevation: 4 + 8 * lift.value,
    transform: [
      { perspective: 700 },
      { translateY: -6 * lift.value },
      { rotateX: `${rx.value}deg` },
      { rotateY: `${ry.value}deg` },
      { scale: scale.value + 0.06 * lift.value },
    ],
  }));

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: 14, shadowColor: '#D6327A' },
        animatedStyle,
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
});

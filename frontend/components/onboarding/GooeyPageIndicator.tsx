import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

type GooeyPageIndicatorProps = {
  activeIndex: number;
  pageCount: number;
};

const DOT_SIZE = 10;
const PILL_WIDTH = 30;
const GAP = 18;

export default function GooeyPageIndicator({ activeIndex, pageCount }: GooeyPageIndicatorProps) {
  
  // using Array.from to create a new array which have width size according to the active page

  const itemWidths = useRef(
    Array.from({ length: pageCount }, (_, index) =>
      new Animated.Value(index === activeIndex ? PILL_WIDTH : DOT_SIZE),
    ),
  ).current;

  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const transitions = itemWidths.map((width, index) =>

      Animated.timing(width, {
        toValue: index === activeIndex ? PILL_WIDTH : DOT_SIZE,
        duration: 420,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: false,
      }),
    );

    pulse.setValue(0);
    const pulseAnimation = Animated.timing(pulse, {
      toValue: 1,
      duration: 420,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    });

    const animation = Animated.parallel([...transitions, pulseAnimation]);
    animation.start();
    return () => animation.stop();
    
  }, [activeIndex, itemWidths, pulse]);

  const pulseScaleX = pulse.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [1, 1.02, 1],
  });
  const pulseScaleY = pulse.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [1, 0.88, 1],
  });

  return (
    <View style={styles.track}>
      {itemWidths.map((width, index) => {
        const isActive = index === activeIndex;

        return (
          <Animated.View key={index} style={[styles.item, { width }]}>
            <Animated.View
              style={[
                styles.indicator,
                isActive ? styles.pill : styles.dot,
                isActive && {
                  transform: [{ scaleX: pulseScaleX }, { scaleY: pulseScaleY }],
                },
              ]}
            />
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
  },
  item: {
    height: DOT_SIZE,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  indicator: {
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderColor:"#00000"
  },
  dot: {
    width: DOT_SIZE,
  },
  pill: {
    width: PILL_WIDTH,
    backgroundColor:"rgba(13, 12, 12, 0.5)"
  },
});

import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

type AppListShimmerProps = {
  variant: 'pick' | 'limits';
  rows?: number;
};

export default function AppListShimmer({ variant, rows = 5 }: AppListShimmerProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const translateX = useSharedValue(0);
  const bandWidth = containerWidth * 0.42;

  useEffect(() => {
    if (containerWidth === 0) return;

    translateX.value = -bandWidth;
    translateX.value = withRepeat(
      withTiming(containerWidth, {
        duration: 1350,
        easing: Easing.linear,
      }),
      -1,
      false,
    );

    return () => cancelAnimation(translateX);
  }, [bandWidth, containerWidth, translateX]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View
      onLayout={event => setContainerWidth(event.nativeEvent.layout.width)}
      style={styles.container}>
      {variant === 'pick'
        ? Array.from({ length: rows }, (_, rowIndex) => (
            <View key={rowIndex} style={styles.gridRow}>
              {[0, 1].map(columnIndex => (
                <View key={columnIndex} style={styles.pickTile}>
                  <View style={styles.pickTileTop}>
                    <View style={[styles.icon, styles.pickIcon]} />
                    <View style={styles.checkbox} />
                  </View>
                  <View style={[styles.line, styles.pickNameLine]} />
                </View>
              ))}
            </View>
          ))
        : Array.from({ length: rows }, (_, index) => (
            <View key={index} style={styles.row}>
              <View style={styles.icon} />

              <View style={styles.textGroup}>
                <View style={[styles.line, styles.titleLine]} />
                <View style={[styles.line, styles.subtitleLine]} />
              </View>

              <View style={styles.limitLine} />
            </View>
          ))}

      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Animated.View
          style={[styles.shimmerBand, { width: bandWidth }, shimmerStyle]}>
          <LinearGradient
            colors={[
              'rgba(255,255,255,0)',
              'rgba(255,255,255,0.78)',
              'rgba(255,255,255,0)',
            ]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    gap: 14,
    paddingTop: 8,
    overflow: 'hidden',
  },
  row: {
    height: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#e9e2d9',
    borderRadius: 20,
    backgroundColor: '#fffdf9',
    overflow: 'hidden',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  pickTile: {
    flex: 1,
    height: 142,
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1,
    borderColor: '#e9e2d9',
    borderRadius: 20,
    backgroundColor: '#fffdf9',
    overflow: 'hidden',
  },
  pickTileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
  },
  pickNameLine: {
    width: '68%',
    height: 12,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#ebe7e1',
  },
  textGroup: {
    flex: 1,
    gap: 9,
  },
  line: {
    height: 10,
    borderRadius: 6,
    backgroundColor: '#ebe7e1',
  },
  titleLine: {
    width: '62%',
  },
  subtitleLine: {
    width: '40%',
    height: 8,
  },
  checkbox: {
    width: 23,
    height: 23,
    borderRadius: 7,
    backgroundColor: '#ebe7e1',
  },
  limitLine: {
    width: 64,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ebe7e1',
  },
  shimmerBand: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
});

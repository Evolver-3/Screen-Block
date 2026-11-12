import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { tileColors } from '../../data';

export default function DepthGradientTiles() {

  const motions = useRef(tileColors.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const animations = motions.map((motion, index) => Animated.loop(
      Animated.sequence([
        Animated.delay(index * 190),
        Animated.timing(motion, {
          toValue: 10,
          duration: 2600 + (index % 3) * 350,
          easing: Easing.inOut(Easing.bounce),
          useNativeDriver: true,
        }),
        Animated.timing(motion, {
          toValue: 0,
          duration: 2600 + (index % 3) * 350,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ));

    animations.forEach(animation => animation.start());
    return () => animations.forEach(animation => animation.stop());
  }, [motions]);

  return (
    <View 
      pointerEvents="none"
      style={styles.tiles}>
        
      {tileColors.map((colors, index) => {
        const direction = index % 2 === 0 ? 1 : -1;

        return (
          <Animated.View
            key={index}
            style={[
              styles.tile,
              {
                zIndex: tileColors.length - index,
                transform: [
                  { 
                    perspective: 1000
                  },
                  {
                    scale: motions[index].interpolate(
                      {
                        inputRange: [0, 1],
                        outputRange: [1, 1.25],
                      }
                    ),
                  },
                  {
                    translateX: motions[index].interpolate(
                      {
                        inputRange: [0, 1],
                        outputRange: [0, direction * 10],
                      }
                    ),
                  },
                  {
                    rotateX: motions[index].interpolate(
                      {
                        inputRange: [0, 1],
                        outputRange: ['0deg', `${direction * 2.8}deg`],
                      }
                    ),
                  },
                ],
              },
            ]}
          >
            <LinearGradient
              colors={colors as [string, string]}
              start={{ x: 0.05, y: 0 }}
              end={{ x: 0.95, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  tile: {
    flex: 1,
    overflow: 'hidden',
  },
});

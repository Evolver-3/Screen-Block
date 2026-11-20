import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { GlassSurface } from '../helper/GlassSurface';
import type { TabBlurTargetRef } from './TabBlurTargetContext';
import { useTheme } from '../../hooks/useTheme';

type FloatingTabBarProps = BottomTabBarProps & {
  activeTarget: TabBlurTargetRef | null;
};

const BAR_HEIGHT = 64;
const SIDE_GAP = 16;

export default function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
  activeTarget,
}: FloatingTabBarProps) {

  const {isDark}=useTheme()
  const [barWidth, setBarWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const routeCount = state.routes.length;
  const itemWidth = routeCount > 0 ? barWidth / routeCount : 0;

  useEffect(() => {
    if (!itemWidth) return;

    const movement = Animated.timing(translateX, {
      toValue: state.index * itemWidth,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    movement.start();
    return () => movement.stop();
  }, [itemWidth, state.index, translateX]);

  const handleLayout = (event: LayoutChangeEvent) => {
    setBarWidth(event.nativeEvent.layout.width);
  };

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.bar,
        { bottom: Math.max(insets.bottom, 8) + 8 },
      ]}
    >
      {activeTarget && barWidth > 0 ? (
        <GlassSurface
          blurTarget={activeTarget}
          width={barWidth}
          height={BAR_HEIGHT}
          radius={BAR_HEIGHT / 2}
          intensity={30}
          shadow={3}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <View pointerEvents="none" style={styles.glassFallback} />
      )}

      {itemWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.selectedPill,
            {
              backgroundColor: isDark?'rgba(255,255,255,0.8)':'rgba(255,255,255,0.4)',
              width: Math.max(itemWidth - 8, 0),
              transform: [{ translateX }],
            },
          ]}
        />
      )}

      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const options = descriptors[route.key].options;
        const color = focused ? '#17171b' : '#55545d';
        const label =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : options.title ?? route.name;
        const icon = options.tabBarIcon?.({ focused, color, size: 20 });

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            testID={options.tabBarButtonTestID}
            onPress={onPress}
            onLongPress={() =>
              emitter.emit({ type: 'tabLongPress', target: route.key })
            }
            style={styles.tabButton}
          >
            <View style={styles.itemContent}>
              {icon}
              <Text numberOfLines={1} style={[styles.label, { color }]}>
                {label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: SIDE_GAP,
    right: SIDE_GAP,
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  glassFallback: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  selectedPill: {
    position: 'absolute',
    left: 4,
    top: 6,
    bottom: 6,
    borderRadius: 26,
    shadowColor: '#17171b',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});

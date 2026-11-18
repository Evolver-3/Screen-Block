import { useCallback, useMemo, useState } from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { GlassSurface } from '../../components/helper/GlassSurface';
import {
  TabBlurTargetContext,
  type TabBlurTargetRef,
} from '../../components/navigation/TabBlurTargetContext';
import { bottomTabData } from '../../data';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BAR_HEIGHT=64;
const SIDE_GAP=16;

export default function TabsLayout() {

  //Bottom tab width according to the device
  const insets=useSafeAreaInsets()
  const [activeTarget, setActiveTarget] = useState<TabBlurTargetRef | null>(null);

  const registerTarget = useCallback((target: TabBlurTargetRef) => {
    setActiveTarget(target);
  }, []);

  const unregisterTarget = useCallback((target: TabBlurTargetRef) => {
    setActiveTarget(current => current === target ? null : current);
  }, []);

  const blurTargetContext = useMemo(() => ({
    activeTarget,
    registerTarget,
    unregisterTarget,
  }), [activeTarget, registerTarget, unregisterTarget]);



  return (
    <TabBlurTargetContext.Provider value={blurTargetContext}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#17171b',
          tabBarInactiveTintColor: '#55545d',
          tabBarStyle: {
            position: 'absolute',
            left: SIDE_GAP,
            right: SIDE_GAP,
            bottom: Math.max(insets.bottom, 8)+8,
            height: BAR_HEIGHT,
            borderRadius: BAR_HEIGHT/2,
            borderTopWidth: 0,
            backgroundColor: 'transparent',
            elevation: 0,
            overflow: 'hidden',
          },
          tabBarBackground: () => activeTarget ? (
            <GlassSurface
              blurTarget={activeTarget}
              intensity={30}
              radius={BAR_HEIGHT/2}
              shadow={3}
              style={StyleSheet.absoluteFill}
            />
          ) : <View style={StyleSheet.absoluteFill} />,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '700',
          },
        }}
      >
        {bottomTabData.map(({ id, name, text, icon: Icon }) => (
    <Tabs.Screen
      key={id}
      name={name}
      options={{
        title: text,
        tabBarLabel: text,
        tabBarIcon: ({ color, size }) => (
          <Icon color={color} size={size} />
        ),
      }}
    />
  ))}

      </Tabs>
    </TabBlurTargetContext.Provider>
  );
}

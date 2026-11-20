import { useCallback, useMemo, useState } from 'react';
import { Tabs } from 'expo-router';
import {
  TabBlurTargetContext,
  type TabBlurTargetRef,
} from '../../components/navigation/TabBlurTargetContext';
import FloatingTabBar from '../../components/navigation/FloatingTabBar';
import { bottomTabData } from '../../data';

export default function TabsLayout() {
  const [activeTarget, setActiveTarget] = useState<TabBlurTargetRef | null>(null);

  const registerTarget = useCallback((target: TabBlurTargetRef) => {
    setActiveTarget(target);
  }, []);

  const unregisterTarget = useCallback((target: TabBlurTargetRef) => {
    setActiveTarget(current => current === target ? null : current);
  }, []);

  const blurTargetContext = useMemo(
    () => ({ activeTarget, registerTarget, unregisterTarget }),
    [activeTarget, registerTarget, unregisterTarget],
  );

  return (
    <TabBlurTargetContext.Provider value={blurTargetContext}>
      <Tabs
        tabBar={(props) => (
          <FloatingTabBar {...props} activeTarget={activeTarget} />
        )}
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#17171b',
          tabBarInactiveTintColor: '#55545d',
          animation:"shift",
          sceneStyle:{
            backgroundColor:"#000000"
          }
        }}
      >
        {bottomTabData.map(({ id, name, text, icon: Icon }) => (
          <Tabs.Screen
            key={id}
            name={name}
            options={{
              title: text,
              tabBarLabel: text,
              tabBarIcon: ({ color, size }) => <Icon color={color} size={size} />,
            }}
          />
        ))}
      </Tabs>
    </TabBlurTargetContext.Provider>
  );
}

import { createContext } from 'react';
import type { ComponentRef, RefObject } from 'react';
import type { BlurTargetView } from 'expo-blur';

export type TabBlurTargetRef = RefObject<ComponentRef<typeof BlurTargetView> | null>;

type TabBlurTargetContextValue = {
  activeTarget: TabBlurTargetRef | null;
  registerTarget: (target: TabBlurTargetRef) => void;
  unregisterTarget: (target: TabBlurTargetRef) => void;
};

export const TabBlurTargetContext = createContext<TabBlurTargetContextValue | null>(null);

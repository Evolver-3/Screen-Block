import React, { useCallback, useContext, useRef, ComponentRef,  } from 'react'
import { View,StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BlurTargetView } from 'expo-blur'
import { useFocusEffect } from 'expo-router'
import { TabBlurTargetContext,TabBlurTargetRef } from '../navigation/TabBlurTargetContext'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import GradientCircle from '../CodedSvg/GradientCircle'
import { useTheme } from '../../hooks/useTheme'


type WrapperProps = {
  children: React.ReactNode
  renderOverlay?: (blurTarget: TabBlurTargetRef) => React.ReactNode
}

const Wrapper = ({ children, renderOverlay }: WrapperProps) => {

  const {isDark}=useTheme()
  const tabBlurContext = useContext(TabBlurTargetContext)

  //ref for the overlay, if any
  const targetRef = useRef<ComponentRef<typeof BlurTargetView>>(null)

  //ref for the screen which is currently in focus or not
  const registerTarget = tabBlurContext?.registerTarget
  const unregisterTarget = tabBlurContext?.unregisterTarget


  //using useFocusEffect for to run the callback when the route becames active
  useFocusEffect(
    //useCallback is for calling stable callback, unless the dependency array  function changes
    useCallback(() => {
      //check if the wrapper is used outside the tabs
    if (!registerTarget || !unregisterTarget) return;

    //declaring ref when the tab is clicked and removing it, when moving to another screen
    registerTarget(targetRef);
    return () => unregisterTarget(targetRef);
  }, [registerTarget, unregisterTarget]))

  const screen = (

    <SafeAreaView
    className="flex-1 bg-white dark:bg-neutral-800">
      <View style={{flex:1,backgroundColor:isDark?"rgba(255,255,255,0.3)":"rgba(255,255,255,0.9)"}}>
      <View
        pointerEvents="none"
        style={StyleSheet.absoluteFill}>
          <GradientCircle/>
      </View>
      {children}
      </View>
    </SafeAreaView>
  )

  return (
    <View style={{ flex: 1 }}>
      {tabBlurContext ? (
       <BlurTargetView ref={targetRef} style={{ flex: 1}}>
          {screen}
       </BlurTargetView>
      ) : screen}
      {renderOverlay?.(targetRef)}
    </View>
  )
}

export default Wrapper

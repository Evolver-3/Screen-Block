import "../global.css"
import { Stack} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { SafeAreaProvider} from 'react-native-safe-area-context';
import { getOnboardingStatus } from "../services/onboardingService";

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loading,setLoading]=useState(true)
  const [onboardingCompleted,setOnboardingCompleted]=useState(false)

  useEffect(()=>{
    async function checkOnboarding(){

      try{
        const status=await getOnboardingStatus()
        setOnboardingCompleted(status)
      }catch(error){
        console.log(error)
      }finally{
      setLoading(false)
      }
    }
    
    checkOnboarding()
  },[])


  useEffect(() => {
    if (!loading) {
      SplashScreen.hideAsync();
    }
  }, [loading]);

  if(loading) return null

  return (
    <SafeAreaProvider >
      <Stack screenOptions={{headerShown:false
      }}>
        <Stack.Protected guard={!onboardingCompleted}>
          <Stack.Screen name="(onboarding)"/>
        </Stack.Protected>

        <Stack.Protected guard={!onboardingCompleted}>
          <Stack.Screen name="(tabs)"/>
        </Stack.Protected>
        
      </Stack>
    </SafeAreaProvider>
  )
}
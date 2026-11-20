import AsyncStorage from '@react-native-async-storage/async-storage'

//declare a key
const ONBOARDING_KEY='hasCompletedOnboarding'

//store true as string, when the user completes onboarding
export async function completeOnboarding(){
  await AsyncStorage.setItem(ONBOARDING_KEY,"true")
}

//to retrive the onboarding status, 
export async function getOnboardingStatus(){
  const status=await AsyncStorage.getItem(ONBOARDING_KEY)
  return status === "true"
}
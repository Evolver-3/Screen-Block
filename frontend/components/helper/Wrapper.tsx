import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

const Wrapper = ({children}:{children:React.ReactNode}) => {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-neutral-950">
      {children}
      
    </SafeAreaView>
  )
}

export default Wrapper
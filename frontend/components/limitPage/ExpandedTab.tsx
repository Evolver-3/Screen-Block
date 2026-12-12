import { View, Text, Pressable, StyleSheet,Image } from 'react-native'
import React, {useEffect, useState,Dispatch,SetStateAction } from 'react'
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming,Easing } from 'react-native-reanimated'
import { ChevronDown, ChevronUp } from 'lucide-react-native'
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import {
  loadSelectedAppPackageNames,
  saveSelectedAppPackageNames,
} from '../../services/selectedAppsStorage';
import { TimeConvert } from '../../helper/TimeConvert';
import AsyncStorage from '@react-native-async-storage/async-storage';
import deviceManager from '../../modules/device-manager';
import { useTheme } from '../../hooks/useTheme'
import RemoveAction from '../../components/limitPage/RemoveAction';
import { Plus } from 'lucide-react-native';

type ExpandedTabProps={
  item:{
    packageName:string,
    name:string,
    usageMs:number,
    iconBase64:string
  },
  setSelectedApps: Dispatch<SetStateAction<AppUsage | null>>,
  setLimitsData:Dispatch<SetStateAction<Record<string, number>>>,
  setError:Dispatch<SetStateAction<string>>,
  setTabOpen:Dispatch<SetStateAction<boolean>>,
  setClickedApp: Dispatch<SetStateAction<{
    packageName: string;
    name: string;
    usageMs: number;
    iconBase64: string;
    } | null>>,
  expanded:boolean,
  onToggleExpand:()=>void
}

const ExpandedTab = ({item,setSelectedApps,setLimitsData,setError,setTabOpen,setClickedApp,expanded,onToggleExpand}:ExpandedTabProps) => {

  const [expand,setExpand]=useState(false)

  const {colors}=useTheme()
  const height=useSharedValue(0)

  const press=()=>{
    const nextExpand = !expand
    setExpand(nextExpand)
    height.value = withTiming(nextExpand ? 1 : 0,{
      duration:380,  
      easing:Easing.in(Easing.cubic)
    })
  }
  
  const expandStyle=useAnimatedStyle(()=>({
    height:interpolate(
      height.value,
      [0,1],
      [68,240]
    )
  }))

  useEffect(()=>{
    height.value=withTiming(expanded?1:0,{
      duration:380,
      easing:Easing.in(Easing.cubic)
    })
  },[expanded,height])

  const handleRemoveApp = async (packageName: string) => {
  
      try {
        
        //getting every selected and stored apps on the AsyncStorage
        const [selectedNames, storedLimits] = await Promise.all([
          loadSelectedAppPackageNames(),
          AsyncStorage.getItem('screenblock:app-limits'),
        ]);
  
        //add the apps in a set, so that removing with packageName is possible
        const nextSelectedNames = new Set(selectedNames);
  
        //removing the app from the set
        nextSelectedNames.delete(packageName);
  
        //delete the app from the asyncStorage for the consistency of the data
        const nextLimits: Record<string, number> = storedLimits
          ? JSON.parse(storedLimits)
          : {};
        delete nextLimits[packageName];
  
        //now save the remaining apps on the asyncStorage, also remove the limit data from the deviceManager
        await Promise.all([
          saveSelectedAppPackageNames(nextSelectedNames),
          AsyncStorage.setItem('screenblock:app-limits', JSON.stringify(nextLimits)),
          deviceManager.removeAppLimit(packageName),
        ]);
  
        //update the state variable by removing the app with the packageName
        setSelectedApps(current =>
          current?.filter(app => app.packageName !== packageName) ?? null,
        );
  
        //update the state for limits data
        setLimitsData(nextLimits);
      } catch (removeError) {
        setError(String(removeError));
      }
    };
  return (
    <View
    style={styles.swipeCard}>
      <Animated.View
      style={[{width:"100%",backgroundColor:"transparent"},expandStyle]}>
        <ReanimatedSwipeable
          containerStyle={styles.swipeableContainer}
          friction={2}
          rightThreshold={4}
          overshootRight={true} 
          renderRightActions={(progress) =>(
            <RemoveAction
              progress={progress}
              onRemove={()=>void handleRemoveApp(item.packageName)}/>
          )}>
        
              {/* app card */}
          <Animated.View
            style={[
              styles.app,
              {
                borderColor:colors.border,
                backgroundColor:colors.cardColor,
                alignItems:expand?"baseline":"center",
                height:"100%"
              }
            ]}
            // onPress={() => {
            //   setTabOpen(true);
            //   setClickedApp(item);
            // }}
            >
              <View
              style={{
                flex:1,
                flexDirection:"row"
              }}>
                <View
              style={{flex:1,
                flexDirection:"row",
                gap:20,
                paddingVertical:13,
                paddingHorizontal:15,
              }}>
                <Image
                source={{ uri: `data:image/png;base64,${item.iconBase64}` }}
                style={[styles.image,{borderColor:colors.border}]}
                />
               
                <View 
                style={{flexDirection:'column',gap:4,alignItems:"flex-start"}}>
                  <Text
                    style={[styles.appName,{color:colors.text}]}>
                    {item.name}
                  </Text>
                  <Text 
                    style={styles.appTimer}>   {TimeConvert(item.usageMs)}
                  </Text>
                </View>
              </View>

              <View
              style={styles.icon}>
                <Pressable 
                android_ripple={{
                  color:colors.border,
                  borderless:true
                }}
                style={styles.press}
                onPress={()=>{
                  press
                  onToggleExpand()
                }}>
                  <ChevronDown size={30} color={colors.text}/>
              </Pressable>
              </View>
              </View>

              {expand??(
                <View
                style={{
                  flex:1,
                  height:160,
                  backgroundColor:"#000000"
                }}>
                  <Text>hello</Text>
                </View>
              )}

          </Animated.View>
        </ReanimatedSwipeable>

      </Animated.View>
    </View>
  )
}

export default ExpandedTab


const styles=StyleSheet.create({
swipeCard:{
  width:'100%',
  marginVertical:8,
  borderRadius:20
},
swipeableContainer:{
  borderRadius:20,
  overflow:'hidden',
},
app:{
  flexDirection:"column",
  borderRadius:20,
  borderWidth:1,
  
},
image:{
  width:40,
  height:40,
  borderRadius:10,
  borderWidth:1
},
sideContent:{
  flexDirection:'row',
  alignItems:"center",
  justifyContent:"space-between",
  flex:1
},
appName:{
  fontSize:15,
  fontWeight:'600',
  color:'#24201d',
},
appTimer:{
  fontSize:12,
  fontWeight:'500',
  color:'#756b63',
},
icon:{
  width:60,
  height:68,
  alignItems:"center",
  justifyContent:"center",
  backgroundColor:"transparent",
  borderRadius:20,
  overflow:"hidden"
},
press:{
  padding:3,
  borderRadius:20
}
})
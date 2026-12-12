import { useState, useCallback } from 'react';
import { AppState,  StyleSheet, Text, View } from 'react-native';
import Wrapper from '../../components/helper/Wrapper';
import ModalAnimate from '../../components/limitPage/ModalAnimate';
import {
  loadSelectedAppPackageNames,
  saveSelectedAppPackageNames,
} from '../../services/selectedAppsStorage';
import deviceManager from '../../modules/device-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import AppListShimmer from '../../components/helper/AppListShimmer';
import { useTheme } from '../../hooks/useTheme';
import Animated, { LinearTransition, Easing } from 'react-native-reanimated';
import ExpandedTab from '../../components/limitPage/ExpandedTab'

export default function Limits() {

  // state for app data
  const [selectedApps,setSelectedApps]=useState<AppUsage| null>(null)

  //state for saving the list of apps new chosen time
  const [limitsData,setLimitsData]=useState<Record<string,number>>({})

  //state for managing the modal 
  const [tabOpen,setTabOpen]=useState(false)

  //particular app state for modal UI and rendering
  const [clickedApp,setClickedApp]=useState<AppUsage[number] | null>(null)

  // state for loading Ui
  const [loading,setLoading]=useState(true)

  // state for error handling
  const [error,setError]=useState("")

  //expandedpackageName state

  const [expandedPackageName,setExpandedPackageName]=useState<string | null>(null)

  //fetching the app usage data from devicemanager, on certain period.

  useFocusEffect(
    useCallback(()=>{
      let active=true;
      
      let midnightTimeout: ReturnType<typeof setTimeout>;

      const loadApps=async()=>{
        try {
          // getting the selected apps and the data of all the apps from device-manager
          const [selectedNames,deviceApps]=await Promise.all([
            loadSelectedAppPackageNames(),
            deviceManager.getInstalledAppsUsageTime()
          ])

          if(!active) return;

          //filter the data according to the selected apps with their names, sort them in decreasing order according to their usageTime

          const selectedAppsData=deviceApps.filter(app=>selectedNames.has(app.packageName)).sort((a,b)=>b.usageMs-a.usageMs)

          setSelectedApps(selectedAppsData)
          setError("")

        } catch (loadError) {
          if(active) setError(String(loadError))
          
        }finally{
          if(active) setLoading(false)
        }

      }

      //to refetch the data on midnight to get new day data

      const scheduleMidnightRefresh=()=>{
        const now=new Date()
        const nextMidnight=new Date(now)
        console.log(now,nextMidnight)
        nextMidnight.setHours(24,0,0,100)

        //calling the loadApps everynight
        midnightTimeout=setTimeout(()=>{
          void loadApps()
          scheduleMidnightRefresh()
        },Math.max(0,nextMidnight.getTime()-now.getTime()))
      }

      //initial load
      void loadApps()
      //whenever the limits page got active reloads loadApps
      const appStateSubscription=AppState.addEventListener('change',state=>{
        if(state==='active') void loadApps()
      })

      scheduleMidnightRefresh()

      //fallback
      return()=>{
        active=false
        appStateSubscription.remove()
        clearTimeout(midnightTimeout)
      }
    },[])
  )

  //provide the function for modal, which gets the new limitsMs for selected packages
  const handleSave=async(packageName:string,limitMs:number)=>{
    const nextLimits={
      ...limitsData,
      [packageName]:limitMs
    }

    setLimitsData(nextLimits)

    //set the data in AsyncStorage with key
    await AsyncStorage.setItem(
      'screenblock:app-limits',
      JSON.stringify(nextLimits)
    )

    // now save the value on deviceManger so the native can reach the chosen values
    await deviceManager.saveAppLimit(packageName,limitMs)
    setTabOpen(false)
  }

  //function for removing an app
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

  //fetch the new limits from the AsyncStorage after every page load 

  useFocusEffect(
    useCallback(()=>{
      let active=true;

      AsyncStorage.getItem('screenblock:app-limits').then(raw=>{
        if(active && raw){
          setLimitsData(JSON.parse(raw))
        }
      })
      return()=>{
        active=false
      }
    },[])
  )

  //to give a time animation on deletion of the row, so that the rows below it have a smooth transition
  const rowLayout=LinearTransition.duration(180).easing(Easing.out(Easing.cubic))
  
  const {colors}=useTheme()

  return (
    <Wrapper>
      <View style={styles.container}>
        <View
        style={styles.topHeading}>
          <Text
          style={[styles.topText,{color:colors.headText}]}>{"Set limit"}</Text>
        </View>

      <Animated.FlatList
      itemLayoutAnimation={rowLayout}
      data={selectedApps?? []}
      showsVerticalScrollIndicator={false}
      keyExtractor={item=>item.packageName}
      style={{flex:1,paddingTop:8}}
      contentContainerStyle={styles.scrollContainer}
      ListEmptyComponent={loading ? <AppListShimmer variant="limits" /> : undefined}

      renderItem={({item})=>{
        const limitsMs=limitsData[item.packageName]
        return(
          <ExpandedTab 
            item={item}
            setSelectedApps={setSelectedApps}
            setLimitsData={setLimitsData}
            setError={setError}
            setTabOpen={setTabOpen}
            setClickedApp={setClickedApp}
            expanded={expandedPackageName===item.packageName}
            onToggleExpand={()=>
              setExpandedPackageName(current=>current===item.packageName ? null: item.packageName)
            }
          />
        )
      }}
      />
      </View>

      <ModalAnimate
      visible={tabOpen}
      app={clickedApp}
      onSave={handleSave}
      onRequestClose={()=>setTabOpen(false)}/>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  container:{
    flex:1,
    paddingHorizontal:18,
    paddingTop:15
  },
  scrollContainer:{
    flexGrow:1,
    paddingBottom:100
  },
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
  flexDirection:"row",
  alignItems:'center',
  borderRadius:20,
  borderWidth:1,
  paddingVertical:13,
  paddingHorizontal:15,
  gap:24,
},
image:{
  width:40,
  height:40,
  borderRadius:10,
  borderWidth:1
,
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
topHeading:{
  paddingLeft:0
},
topText:{
  fontSize:28,
  fontWeight:600
},
icon:{
  width:20,
  height:20,
  borderRadius:10,
  alignItems:"center"
}


});

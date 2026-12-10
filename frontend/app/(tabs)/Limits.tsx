import { useState, useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, Image } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Trash2 } from 'lucide-react-native';
import Wrapper from '../../components/helper/Wrapper';
import ModalAnimate from '../../components/limitPage/ModalAnimate';
import {
  loadSelectedAppPackageNames,
  saveSelectedAppPackageNames,
} from '../../services/selectedAppsStorage';
import { TimeConvert } from '../../helper/TimeConvert';
import deviceManager from '../../modules/device-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import AppListShimmer from '../../components/helper/AppListShimmer';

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

  //fetching

  useFocusEffect(
    useCallback(()=>{
      let active=true;

      const loadApps=async()=>{
        setLoading(true)

        try {
          const [selectedNames,deviceApps]=await Promise.all([
            loadSelectedAppPackageNames(),
            deviceManager.getInstalledAppsUsageTime()
          ])

          if(!active) return;

          const selectedAppsData=deviceApps.filter(app=>selectedNames.has(app.packageName)).sort((a,b)=>b.usageMs-a.usageMs)

          setSelectedApps(selectedAppsData)

        } catch (error) {
          if(active) setError(String(error))
          
        }finally{
          if(active) setLoading(false)
        }

      }

      loadApps()
      return()=>{
        active=false
      }
    },[])
  )

  //function for modal, which gets the new limitsMs for a particular packageName
  const handleSave=async(packageName:string,limitMs:number)=>{
    const nextLimits={
      ...limitsData,
      [packageName]:limitMs
    }

    setLimitsData(nextLimits)

    await AsyncStorage.setItem(
      'screenblock:app-limits',
      JSON.stringify(nextLimits)
    )

    // now save the value on deviceManger so the native can reach the chosen values

    await deviceManager.saveAppLimit(packageName,limitMs)
    setTabOpen(false)
  }

  //function for removing an chosen app
  const handleRemoveApp = async (packageName: string) => {

    try {
      const [selectedNames, storedLimits] = await Promise.all([
        loadSelectedAppPackageNames(),
        AsyncStorage.getItem('screenblock:app-limits'),
      ]);

      const nextSelectedNames = new Set(selectedNames);
      nextSelectedNames.delete(packageName);

      const nextLimits: Record<string, number> = storedLimits
        ? JSON.parse(storedLimits)
        : {};
      delete nextLimits[packageName];

      await Promise.all([
        saveSelectedAppPackageNames(nextSelectedNames),
        AsyncStorage.setItem('screenblock:app-limits', JSON.stringify(nextLimits)),
        deviceManager.removeAppLimit(packageName),
      ]);

      setSelectedApps(current =>
        current?.filter(app => app.packageName !== packageName) ?? null,
      );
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
  

  return (
    <Wrapper>

      <FlatList
      data={selectedApps?? []}
      keyExtractor={item=>item.packageName}
      style={{flex:1,paddingTop:30,paddingBottom:100}}
      contentContainerStyle={styles.scrollContainer}
      ListEmptyComponent={loading ? <AppListShimmer variant="limits" /> : undefined}
      ListHeaderComponent={
        <View
        style={styles.topHeading}>
          <Text
          style={styles.topText}>
            Set limit
          </Text>
        </View>
      }

      renderItem={({item})=>{
        const limitsMs=limitsData[item.packageName]
        return(
          <View style={styles.swipeCard}>


            <ReanimatedSwipeable
              containerStyle={styles.swipeableContainer}
              friction={4}
              rightThreshold={42}
              overshootRight={false}
              renderRightActions={() => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.name} from selected apps`}
                  onPress={() => void handleRemoveApp(item.packageName)}
                  style={styles.removeAction}>
                  <Trash2 size={20} color="#ffffff" />
                  <Text style={styles.removeActionText}>Remove</Text>
                </Pressable>
              )}>
              <Pressable
                style={styles.app}
                onPress={() => {
                  setTabOpen(true);
                  setClickedApp(item);
                }}>
                <Image
                  source={{ uri: `data:image/png;base64,${item.iconBase64}` }}
                  style={styles.image}
                />

                <View style={styles.sideContent}>
                  <View>
                    <Text style={styles.appName}>{item.name}</Text>
                    <Text style={styles.appTimer}>{TimeConvert(item.usageMs)}</Text>
                  </View>

                  <Text>
                    {limitsMs !== undefined ? TimeConvert(limitsMs) : 'Set limit'} until limit
                  </Text>
                </View>
              </Pressable>
            </ReanimatedSwipeable>
          </View>
        )
      }}
      />

      <ModalAnimate
      visible={tabOpen}
      app={clickedApp}
      onSave={handleSave}
      onRequestClose={()=>setTabOpen(false)}/>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  scrollContainer:{
    padding:24,
    paddingTop:0,
    flexGrow:1
  },
  swipeCard:{
    width:'100%',
    marginVertical:8,
    borderRadius:20,
    elevation:2,
    shadowColor:'#342a20',
    shadowOffset:{ width:0, height:2 },
    shadowOpacity:0.07,
    shadowRadius:6,
  },
  swipeableContainer:{
    borderRadius:20,
    overflow:'hidden',
  },
  removeAction:{
    width:88,
    flex:1,
    alignItems:'center',
    justifyContent:'center',
    gap:5,
    backgroundColor:'#e85c52',
  },
  removeActionText:{
    color:'#ffffff',
    fontSize:12,
    fontWeight:'700',
  },
  app:{
  flexDirection:"row",
  alignItems:'center',
  borderRadius:20,
  borderWidth:1,
  borderColor:'#e9e2d9',
  backgroundColor:'#fffdf9',
  paddingVertical:13,
  paddingHorizontal:15,
  gap:14,
},
image:{
  width:40,
  height:40,
  borderRadius:10,
  borderWidth:1,
  borderColor:'#eee8df',
  backgroundColor:'#f2eee8',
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
  paddingVertical:10,
  paddingHorizontal:15,
  marginBottom:0,
  flexDirection:'row',
  alignItems:"center",
  justifyContent:"space-between"
},
topText:{
  fontSize:20,
  fontWeight:'500',
  color:'#24201d',
}


});

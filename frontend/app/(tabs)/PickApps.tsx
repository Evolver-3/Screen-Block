import { useState, useEffect, useRef, useCallback, type ComponentRef } from 'react';
import { View, Text, Pressable, StyleSheet, TextInput, Image, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Extrapolation
} from 'react-native-reanimated';
import { CheckIcon, Search } from 'lucide-react-native';
import Wrapper from '../../components/helper/Wrapper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import deviceManager from '../../modules/device-manager';
import {
  loadSelectedAppPackageNames,
  saveSelectedAppPackageNames,
} from '../../services/selectedAppsStorage';
import AppListShimmer from '../../components/helper/AppListShimmer';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';


export default function PickApps(){
 
  const insets = useSafeAreaInsets();
  const [permission,setPermission]=useState('')
  const [error, setError] = useState('');
  const [systemLoading,setSystemLoading]=useState(true)

  //state for the getting the apps id according to the selection
  const [selectedApps,setSelectedApps]=useState<Set<string>>(()=>new Set())
  const [selectedAppsReady,setSelectedAppsReady]=useState(false)


  const [appData, setAppData]=useState<{packageName:string,name:string,usageMs:number,iconBase64:string}[]>([])
  const [query,setQuery]=useState('')
  const searchInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const toggleApp=(packageName:string)=>{
    if (!selectedAppsReady) return;

    setSelectedApps(current=>{
      const next=new Set(current)
      if(next.has(packageName))next.delete(packageName)
        else next.add(packageName)

      return next
    })
  }


  //for scroll animation
  const {width:screenWidth}=useWindowDimensions()
  const collapseProgress = useSharedValue(0);
  const scrollY=useSharedValue(0)
  const isCollapsed = useSharedValue(false);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const y = event.contentOffset.y;
      scrollY.value=y

      if (y > 32 && !isCollapsed.value) {
        isCollapsed.value = true;
        collapseProgress.value = withTiming(1, {
          duration: 360,
          easing: Easing.out(Easing.cubic),
        });
      } else if (y < 8 && isCollapsed.value) {
        isCollapsed.value = false;
        collapseProgress.value = withTiming(0, {
          duration: 360,
          easing: Easing.out(Easing.cubic),
        });
      }
    },
  });

  const searchBarAnimatedStyle = useAnimatedStyle(() => ({
    width: interpolate(collapseProgress.value, [0, 1], [screenWidth - 40, 54]),
  }));

  const searchInputAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(collapseProgress.value, [0, 0.65, 1], [1, 0, 0]),
  }));

  const expandSearchBar = () => {
    isCollapsed.value = false;
    collapseProgress.value = withTiming(0, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
    searchInputRef.current?.focus();
  };

  const fixedTitleStyle=useAnimatedStyle(()=>({
    opacity:interpolate(
      scrollY.value,
      [85,110],
      [0,1],
      Extrapolation.CLAMP
    ),
    transform:[{
      translateY:interpolate(
        scrollY.value,
        [85,110],
        [6,0],
        Extrapolation.CLAMP
      )
    }]
  }))
  

  //render the apps data with useEffect

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setSelectedAppsReady(false);

      loadSelectedAppPackageNames()
        .then(savedPackageNames => {
          if (isActive) setSelectedApps(savedPackageNames);
        })
        .catch(err => {
          if (isActive) setError(String(err));
        })
        .finally(() => {
          if (isActive) setSelectedAppsReady(true);
        });

      return () => {
        isActive = false;
      };
    }, []),
  );

  useEffect(() => {
    if (!selectedAppsReady) return;

    saveSelectedAppPackageNames(selectedApps).catch(err => setError(String(err)));
  }, [selectedApps, selectedAppsReady]);

  useEffect(()=>{
    const getDeviceAppData = async() => {

      setSystemLoading(true)
        try {
          const accessAllowed= deviceManager.hasUsageAccess()

          setPermission(accessAllowed?'Allowed':'Not Allowed')
          
          if(!accessAllowed){
            await deviceManager.requestUsageAccess();
            return;
          }
          const data=await deviceManager.getInstalledAppsUsageTime()
          
          console.log("Native result:",data)
          setAppData([...data].sort((a, b) => b.usageMs - a.usageMs))

          setError('');
        } catch (err) {
          setError(String(err));
        }finally{
          setSystemLoading(false)
        }
      };

    getDeviceAppData()
  },[])

  //filter the app according to the search
   const filteredApps = appData.filter(app =>
     app.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
   );

   const {colors}=useTheme()

  return (
  <Wrapper

    //search bar
    renderOverlay={()=>(
    <View style={[styles.topBar,{
      top:insets.top+20
    }]}>

      <Animated.Text
        numberOfLines={1}
        style={[styles.fixedTitle,
          {
            left:insets.left+39,
            color:colors.headText
          },fixedTitleStyle
          ]}>
          Select apps
      </Animated.Text>

      <View style={styles.content}>

          {/*Search bar*/}
        <Animated.View style={[styles.searchBar, searchBarAnimatedStyle,{
          backgroundColor:colors.cardColor,
          borderColor:colors.borderNew
        }]}>
          <Animated.View style={[styles.searchInputWrap, searchInputAnimatedStyle]}>
            <TextInput
              ref={searchInputRef}
              placeholder="Search apps..."
              placeholderTextColor="#8b8178"
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              style={[styles.search,
                {
                  color:colors.text
                }
              ]}
            />
          </Animated.View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Focus app search"
            onPress={expandSearchBar}
            style={({ pressed }) => [styles.searchButton, pressed && styles.searchButtonPressed]}
          >
            <Search size={19} color={colors.iconBg} strokeWidth={2.4} />
          </Pressable>
        </Animated.View>

      </View>
    </View>
  )}>
    
    {/* Container */}
    <View 
    style={{paddingTop:80,flex:1,backgroundColor:colors.background}}>

    {/* FlatList for scroll and dynamic Ui */}
    <Animated.FlatList
    onScroll={scrollHandler}
    scrollEventThrottle={16}
    data={filteredApps}
    numColumns={2}
    columnWrapperStyle={styles.gridRow}
    extraData={selectedApps}

    //header tab
    ListHeaderComponent={
      query.length !==0 ?(
      <View
      style={styles.topHeading}>
        <Text
         style={[styles.topText,{color:colors.headText}]}>Finding....</Text>
      </View>):(<View
      style={styles.topHeading}>
        <Text style={[styles.topText,{color:colors.headText}]}>
          Select apps
        </Text>
        <Text style={[styles.sideText,{color:colors.headText}]}>
          {selectedApps.size===0?appData.length:selectedApps.size}
        </Text>
      </View>)
    }

    keyExtractor={item => item.packageName}
    contentContainerStyle={styles.scrollContainer}
    ListEmptyComponent={systemLoading ? <AppListShimmer variant="pick" /> : undefined}
    renderItem={({ item }) => {
      const checked=selectedApps.has(item.packageName)
  
      return(
        <Pressable 
        accessibilityRole='checkbox'
                accessibilityState={{checked, disabled: !selectedAppsReady}}
                style={[styles.appTile,checked && styles.appTileSelected,{
                  backgroundColor:colors.cardColor,
                  borderColor:colors.border
                }]}
                disabled={!selectedAppsReady}
                onPress={()=>toggleApp(item.packageName)}>
          <View 
            style={styles.tileTop}>
            <Image
              source={{ uri: `data:image/png;base64,${item.iconBase64}` }} 
              style={[styles.image,{
                borderColor:colors.border
              }]} />

            <View
              style={[styles.checkBox,{
                backgroundColor:checked?"green":colors.smallBg,
                borderColor:colors.border
              }]}>
                {checked &&<CheckIcon size={17} color={colors.smallBg} strokeWidth={3} />}
            </View>
          </View>
            
          <Text 
            style={[styles.appName,{color:colors.text}]}>
            {item.name}
          </Text>
        </Pressable>
        
      )}}
    
    />
    </View>
  </Wrapper>
  )
}




const styles=StyleSheet.create({
gridRow: {
  justifyContent: 'space-between',
  marginBottom: 12,
},
appTile: {
  width: '48%',
  height: 122,
  justifyContent: 'space-between',
  padding: 14,
  borderRadius: 20,
  borderWidth: 1
},
appTileSelected: {
  borderColor: '#4545e8',
},
tileTop: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},

  topBar:{
    position: 'absolute',
    left: '0%',
    width:"100%",
    paddingHorizontal:0,
    height:60
  },
  content:{
    flexDirection:'row',
    paddingHorizontal:20,
    justifyContent:'flex-end',
    alignItems:'center'
  },
  fixedTitle:{
    position:"absolute",
    top:18,
    fontSize:20,
    fontWeight:'500'
  },
  scrollContainer:{
    padding:24,
    paddingTop:0,
    flexGrow:1
  },
  searchBar:{
    height:56,
    flexDirection:'row',
    alignItems:'center',
    paddingHorizontal:16,
    borderRadius:28,
    borderWidth:1,
    elevation:3,
    shadowColor:'#342a20',
    shadowOffset:{ width:0, height:3 },
    shadowOpacity:0.12,
    shadowRadius:8,
  },
  search:{
    flex:1,
    height:'100%',
    paddingHorizontal:4,
    fontSize:15,
  },
  searchInputWrap:{
    flex:1,
    height:'100%',
    overflow:'hidden',
  },
  searchButton:{
    width:40,
    height:40,
    borderRadius:20,
    alignItems:'center',
    justifyContent:'center'
  },
  searchButtonPressed:{
    opacity:0.75,
  },
appList:{
  flex:1,
  flexDirection:'column',
  paddingVertical:10
},
topHeading:{
  paddingVertical:10,
  paddingHorizontal:15,
  marginBottom:0,
  flexDirection:'row',
  alignItems:"baseline",
  justifyContent:"space-between"
},
topText:{
  fontSize:20,
  fontWeight:500
},
sideText:{
  fontSize:14,
  fontWeight:300
},
app:{
  flexDirection:"row",
  alignItems:'center',
  borderRadius:20,
  borderWidth:1,
  borderColor:'#e9e2d9',
  backgroundColor:'#fffdf9',
  marginVertical:8,
  paddingVertical:13,
  paddingHorizontal:15,
  elevation:2,
  shadowColor:'#342a20',
  shadowOffset:{ width:0, height:2 },
  shadowOpacity:0.07,
  shadowRadius:6,
  gap:14,
},
image:{
  width:40,
  height:40,
  borderRadius:10,
  borderWidth:1
},
appName:{
  fontSize:15,
  fontWeight:'600'
},
appTimer:{
  fontSize:12,
  fontWeight:'500',
  color:'#756b63',
},
sideContent:{
  flexDirection:'row',
  alignItems:"center",
  justifyContent:"space-between",
  flex:1
},
checkBox:{
  width:30,
  height:30,
  borderRadius:20,
  alignItems:'center',
  justifyContent:'center',
  borderWidth:1
},
text:{
  color:'#24201d',
  fontSize:12,
}
})

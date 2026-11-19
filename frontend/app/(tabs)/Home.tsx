import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { ComponentRef, useRef } from 'react';
import Wrapper from '../../components/helper/Wrapper';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassSurface } from '../../components/helper/GlassSurface';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import { useTheme } from '../../hooks/useTheme';

const apps = [
  { name: 'Instagram', letter: 'I', color: '#ff8969', used: '1h 22m', limit: '1h 30m', left: '8m left', progress: '91%' },
  { name: 'YouTube', letter: 'Y', color: '#ffd166', used: '1h 05m', limit: '2h', left: '55m left', progress: '54%' },
  { name: 'Chrome', letter: 'C', color: '#8185ff', used: '42m', limit: '1h', left: '18m left', progress: '70%' },
  { name: 'WhatsApp', letter: 'W', color: '#36d2ae', used: '31m', limit: '45m', left: '14m left', progress: '69%' },
];


export default function Home() {
  const insets = useSafeAreaInsets();
  const {isDark}=useTheme()

  return (
    <Wrapper
      renderOverlay={(blurTarget) => (
        <View style={[styles.topBar,{
          top: insets.top + 20
        }]}>
        <GlassSurface
          blurTarget={blurTarget}
          height={72}
          radius={50}
          intensity={45}
          shadow={3}
          frosted={true}
          contentStyle={{ justifyContent: 'center', paddingHorizontal:20 }}
        >
          <View
            style={styles.glassInside}>
            <Text style={styles.barText}>
              {"Today's screen time"}
            </Text>

            <View
            style={{padding:20, backgroundColor:"#ffffff",borderRadius:20}}>

            </View>
          </View>
        </GlassSurface>
        </View>
      )}
    >

      {/* adding scroll for the whole page */}
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>

          <View style={[styles.glassBigInside,
            {
              backgroundColor:isDark?"rgba(255,255,255,0.6)":"rgba(255,255,255,0.9)",
              borderColor:isDark?"rgba(255,255,255,0.9)":"rgba(255,255,255,0.4)"
            }
          ]}>
            <Text style={styles.contentText}>Today’s screen time</Text>
            <Text style={styles.mainTime}>4h 28m</Text>

            <View style={styles.lines}>
          
              <View style={styles.colorLine} /></View>

              <View style={styles.textTab}>
              <Text style={styles.cardText}>
              12 apps used
              </Text>
          
              <Text style={styles.cardText}>
               Goal 6h 30m
              </Text>
              </View>
          </View>

        {/* App Data mapping */}

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 28, marginBottom: 14 }}>
        <Text style={{ fontSize: 23, fontWeight: '700', color: '#17171b' }}>
          Nearing limit
        </Text>
      
        <Pressable>
          <Text style={{ fontSize: 16, fontWeight: '600', color: '#17171b' }}>
            See all
          </Text>
        </Pressable>
        </View>
      
        {/* mapped data  */}
        {apps.map(app => 
        <View
        style={[styles.glassBigInside,
            {
              backgroundColor:isDark?"rgba(255,255,255,0.6)":"rgba(255,255,255,0.9)",
              marginBottom:10,
              borderColor:isDark?"rgba(255,255,255,0.9)":"rgba(255,255,255,0.4)"
            }
          ]}>
          <View
          style={[
            styles.icon,
            { backgroundColor: app.color }]}>
          </View>
          
          <View
           style={styles.align}>
            
            <View
             style={styles.internalAlign}>
              <Text 
              style={styles.name}>
                {app.name}
              </Text>
              <Text 
              style={styles.timeLeft}>
              {app.left}
              </Text>
            </View>
            
            <Text
              style={styles.timeText}>
                {app.used} of {app.limit}
            </Text>
            
            <View
              style={[styles.lines,{
                marginTop:8
              }]}>
              
              <View style={styles.colorLine} />
            </View>
          </View>

      </View>
    )}
      </ScrollView>
    </Wrapper>
  )
}


const styles=StyleSheet.create({
  topBar:{
    position: 'absolute',
    left: '0%',
    width:"100%",
    paddingHorizontal:6
  },
  barText:{
    fontSize:26,
    fontWeight:'700',
    color:"#000000"
  },
  glassInside:{
    flexDirection:"row",
    alignItems:"center",
    justifyContent:"space-between",
    paddingHorizontal:14
  },
  scroll:{ 
    paddingHorizontal: 10, 
    paddingTop: 110, 
    paddingBottom: 300,
    width:"100%"
  },
  glassBig:{
    
  },
  glassBigInside:{
    padding:20,
    borderRadius:20,
    borderWidth:2,

  },
  contentText:{ 
    fontSize: 18, 
    color: '#46454e', 
    fontWeight: '600'
  },
  mainTime:{ 
    fontSize: 54,
    fontWeight: '800', 
    color: '#17171b', 
    marginVertical: 4
  },
 lines:{ 
  height: 10, 
  borderRadius: 8, 
  backgroundColor: '#dedbd6', 
  overflow: 'hidden'
  },
 colorLine:{ 
  height: 10, 
  width: '68%', 
  backgroundColor: '#4146df', 
  borderRadius: 8
  },
 textTab:{ 
  flexDirection: 'row', 
  justifyContent: 'space-between', 
  marginTop: 12
  },
 cardText:{ 
  color: '#46454e', 
  fontSize: 15
  },
  gradientTwo:{ 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 12, 
    padding: 15, 
    borderRadius:14
  },
  icon:{
    width: 56, 
    height: 56, 
    borderRadius: 20, 
    alignItems: 'center', 
    justifyContent: 'center',
  },
  align:{ 
    flex: 1, 
    marginLeft: 12
  },
 internalAlign:{ 
  flexDirection: 'row', 
  justifyContent: 'space-between'
  },
 name:{ 
  fontSize: 19, 
  color: '#17171b', 
  fontWeight: '700'
  },
 timeLeft:{ 
  fontSize: 16, 
  color: '#17171b', 
  fontWeight: '700'
  },
  timeText:{ 
    fontSize: 15, 
    color: '#55545d', 
    marginTop: 2
  }
})

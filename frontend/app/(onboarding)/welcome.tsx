import { ComponentRef, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Wrapper from '../../components/helper/Wrapper';
import {BlurTargetView} from 'expo-blur'
import OrbitingSocial from '../../components/onboarding/OrbitingSocial';
import GooeyPageIndicator from '../../components/onboarding/GooeyPageIndicator';
import {pages} from '../../data'
import { LinearGradient } from 'expo-linear-gradient';

export default function Welcome(){

  //declering ref for the blur property to work
  const targetRef=useRef<ComponentRef<typeof BlurTargetView>>(null)

  //declaring state for the page index (beta)
  const [index,setIndex]=useState(0);
  const page=pages[index];
  const lastPage=index===pages.length-1
  
  return (
  
    <Wrapper>

      <BlurTargetView 
        ref={targetRef}
        style={styles.background}>
          <LinearGradient
          colors={['#627df5', '#8185ff']}
          start={{ x: 0.05, y: 0 }}
          end={{ x: 0.95, y: 1 }}
          style={StyleSheet.absoluteFill}
          />
      </BlurTargetView>
          
        <ScrollView 
          contentContainerStyle={styles.scroll}>

          {/* Page progress indicator */}
          <View 
            style={styles.dotsAll}>
            <GooeyPageIndicator
              activeIndex={index}
              pageCount={pages.length}
            />
          </View>
          
          {/* middle animation */}
          <View
            style={styles.animate}>
              {index === 0 && <></>}
              {index === 1 && <OrbitingSocial />}
              {index ===2 && <></>}
          </View>
              
          {/* Invisible overlay for taking up extra space */}
          <View 
            style={styles.space}/>

          {/* heading */}
          <Text
            style={styles.textHead}>
              {page.title}
          </Text>
                
          {/* descriptions */}
          <Text
            style={styles.textSmall}>
              {page.body}
          </Text>
            
          {/* forward button */}
          <Pressable
            accessibilityRole='button'
            onPress={
              ()=>lastPage
              ?
              router.replace("/(tabs)/PickApps")
              :
              setIndex(index+1)
            } 
            style={styles.press}>
                
            <Text
              style={styles.pressText}>
                {index<2?'Next':'Finish setup'}
            </Text>
          </Pressable>
                
        </ScrollView>

    </Wrapper>
  )
}


const styles=StyleSheet.create({
  background:{
    flex:1,
    flexWrap:'wrap',
    ...StyleSheet.absoluteFill
  },
  blob:{
    position: 'absolute',
    width: 200, 
    height: 200, 
    borderRadius: 100 
  },
  glassOverlay: { 
    flex:1,
    margin:0, 
    width:"100%", 
    height:"100%"
  },
  scroll:{
    padding:24,
    paddingTop:12,
    flexGrow:1
  },
  dotsAll:{
    flexDirection:'row',
    alignItems:'center',
    paddingTop:20,
    marginBottom:0
  },
  animate:{
    height:300,
    alignItems:'center',
    justifyContent:'center'
  },
  space:{
    flex:1,
    minHeight:30
  },
  textHead:{
    maxWidth:300,
    fontSize:38,
    lineHeight:40,
    fontWeight:'800',
    color:'#000000'
  },
  textSmall:{
    fontSize:18,
    fontWeight:'400',
    lineHeight:20,
    color:'rgba(0,0,0,0.9)',
    marginTop:14,
    marginBottom:24
  },
  press:{
    height:70,
    borderRadius:30,
    backgroundColor:'#17171b',
    alignItems:'center',
    justifyContent:'center'
  },
  pressText:{
    fontSize:19,
    fontWeight:'700',
    color:'white'
  }
})

import { useEffect, useRef, ComponentRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { socialIcons } from '../../data';
import Insta from '@/assets/expo.icon/Assets/Insta.svg'
import Facebook from '@/assets/expo.icon/Assets/Facebook.svg'
import Yt from '@/assets/expo.icon/Assets/Yt.svg'
import Chrome from '@/assets/expo.icon/Assets/Chrome.svg'
import { GlassSurface } from '../helper/GlassSurface';


//icons size
const ICON_SIZE = 58;

//orbit for rotating the icons
const ORBIT_RADIUS = 120;

//diameter of the orbit
const ORBIT_SIZE = ORBIT_RADIUS * 2 + ICON_SIZE;

//positions of all the icons
const directions = [
  { x: 0, y: -ORBIT_RADIUS },
  { x: ORBIT_RADIUS, y: 0 },
  { x: 0, y: ORBIT_RADIUS },
  { x: -ORBIT_RADIUS, y: 0 },
];

const svgIcons=[Insta, Facebook, Yt, Chrome]

export default function OrbitingSocial() {
  const iconsTarget = useRef<ComponentRef<typeof BlurTargetView>>(null);

  //animating property for the blur at the center
  const spread = useRef(new Animated.Value(0)).current;
  const blurOpacity = useRef(new Animated.Value(1)).current;

  //text opacity as initial is zero
  const textOpacity = useRef(new Animated.Value(0)).current;

  //rotation initial value for orbit
  const rotation = useRef(new Animated.Value(0)).current;
  

  //getting total 4 icons with slice method
  const icons = socialIcons.slice(0, 4);

  useEffect(() => {
    //animations are in parallel
    const intro = Animated.parallel(
      [
        //
        Animated.timing(spread, {
          toValue: 1,
          duration: 3000,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        //for the blur at the center
        Animated.timing(blurOpacity, 
          {
            toValue: 0,
            duration: 2600,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }
        ),

        //all the sequencial animations for text to pop and show after the blur ends
        Animated.sequence(
          [
            Animated.delay(1700),
            Animated.timing(textOpacity, 
              {
                toValue: 1,
                duration: 700,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
              }
            ),
          ]
        ),
    ]
    );

  //for rotating the icons in orbit
     const orbit = Animated.loop(
      Animated.timing(
        rotation, {
          toValue: 1,
          duration: 24000,
          easing: Easing.linear,
          useNativeDriver: true,
    }));

    //after the intro is finished it's animation then only orbit will animate
    intro.start(({ finished }) => {
      if (finished) orbit.start();
    });

    return () => {
      intro.stop();
      orbit.stop();
    };
  }, [blurOpacity, rotation, spread, textOpacity]);

  const rotationDegrees = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });


  return (
  <View 
    pointerEvents="none"
    style={styles.stage}>

      <BlurTargetView ref={iconsTarget} style={styles.orbitTarget}>
        <Animated.View style={[styles.orbit, { transform: [{ rotate: rotationDegrees }] }]}>
          
          {icons.map((icon, index) => {
            const destination = directions[index];
            const SvgIcon=svgIcons[index]
            const translateX = spread.interpolate(
              {
                inputRange: [0, 1],
                outputRange: [0, destination.x],
              }
            );
            const translateY = spread.interpolate(
              {
                inputRange: [0, 1],
                outputRange: [0, destination.y],
              }
            );

            //counter rotation for icons, so that they will remain upright
            const counterRotation=rotation.interpolate({
              inputRange:[0,1],
              outputRange:['0deg','-360deg']
            })

          return (
            <Animated.View
              key={icon.name}
              style={[
                styles.icon,
                {
                  transform: [{ translateX }, { translateY }],
                },
              ]}
            >
              <Animated.View
              style={{
                transform:[
                  {
                    rotate:counterRotation
                  }
                ]
              }}>
                <SvgIcon width={50} height={40}/>
              </Animated.View>
            </Animated.View>
          );
        })}
        </Animated.View>
      </BlurTargetView>

      <Animated.View
        style={
        [styles.centerBlur, { opacity: blurOpacity }]}>
          <GlassSurface
            intensity={25}
            blurTarget={iconsTarget}
            circle={false}
            width={ 60}
            height={ 60}
            radius={ 20}
            />

      </Animated.View>

      <Animated.Text
        style={
        [
          styles.centerText, 
          {
            opacity: textOpacity
          }
        ]}>

        Are you in loop?

      </Animated.Text>
  </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitTarget: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  background:{
    ...StyleSheet.absoluteFill
  },
  orbit: {
    width: ORBIT_SIZE,
    height: ORBIT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -ICON_SIZE / 2,
    marginTop: -ICON_SIZE / 2,
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: 'white',
    backgroundColor: 'rgba(255,255,255,0.86)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBlur: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 10,
    overflow: 'hidden',
  },
  centerText: {
    position: 'absolute',
    color: '#ffffff',
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
});

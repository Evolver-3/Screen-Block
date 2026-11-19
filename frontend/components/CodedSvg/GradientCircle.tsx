import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import {useWindowDimensions} from 'react-native'

const GradientCircle =() => {
  const {width,height}=useWindowDimensions()

  return (

  <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}
  style={{position:'absolute', top:0, left:0}}
  pointerEvents='none'>
  <Defs>
    <RadialGradient id="blob" cx="50%" cy="50%" r="50%">
      <Stop offset="0%" stopColor="#48bbd8" stopOpacity="0.8" />
      <Stop offset="65%" stopColor="#69f2e6" stopOpacity="0.4" />
      <Stop offset="100%" stopColor="#69f2e6" stopOpacity="0" />
    </RadialGradient>
  </Defs>

  {/* top */}
  <Circle cx={width*0.82} cy={height*0.08 } r={width * 0.4} fill="url(#blob)" />

  {/* center: three different sizes */}
  <Circle cx={width*0.2} cy={height*0.38 } r={width * 0.32} fill="url(#blob)" />
  <Circle cx={width*0.78} cy={height*0.52 } r={width * 0.25} fill="url(#blob)" />
  <Circle cx={width*0.2} cy={height*0.67 } r={width * 0.2} fill="url(#blob)" />

  {/* bottom */}
  <Circle cx={width*0.78} cy={height*0.96 } r={width * 0.42} fill="url(#blob)" />

  </Svg>

  )
}

export default GradientCircle

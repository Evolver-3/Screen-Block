import { View, StyleSheet } from 'react-native';
import type {  ViewStyle } from 'react-native';
import { BlurView} from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../hooks/useTheme';

const RIM = 0.5;

export function GlassSurface(props: GlassProps) {

  const { 
    blurTarget,
    intensity = 10,
    shadow=6,
    style,
    contentStyle,
    frosted=true,
    children
   } = props;

  // Shape-specific sizing
  const shape: ViewStyle = props.circle
    ? { 
      width: props.size ?? "100%",
      height: props.size, 
      borderRadius: props.size / 2 
      }
    : {
      width: props.width,
      height: props.height,
      borderRadius: props.radius ?? 24,
      };

  const outerRadius = shape.borderRadius as number;
  const innerRadius = Math.max(outerRadius - RIM, 0);
  const {isDark}=useTheme()

  return (

    // Gradient rim: bright top-left, faint middle, soft bottom-right

    <LinearGradient
      colors={[
        isDark?"rgba(0,0,0,0.1)":'rgba(255,255,255,0.95)',
        isDark?"rgba(0,0,0,0.9)":'rgba(255,255,255,0.08)',
        isDark?"rgba(0,0,0,0.4)":'rgba(255,255,255,0.45)',
      ]}
      locations={[0, 0.5, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[shape, { padding: RIM }, style]}
    >
      <View style={{ 
        flex: 1,
        borderRadius: innerRadius,
        overflow: 'hidden'
      }}>

      {/* fallback for frosted boolean */}
        {frosted?(
          <BlurView
          blurTarget={blurTarget}
          blurMethod="dimezisBlurView"
          intensity={intensity}
          tint="light"
          style={StyleSheet.absoluteFill}
        />
        ):(
          <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor:isDark?"rgba(0,0,0,0.22)":'rgba(255,255,255,0.22)'
            }
          ]}/>
        )}
        

        {/* Diagonal sheen */}
        <LinearGradient
          pointerEvents="none"
          colors={[
            isDark?"rgba(0,0,0,0.05)":'rgba(255,255,255,0.05)',
            isDark?"rgba(0,0,0,0.05)":'rgba(255,255,255,0.05)'
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* One-sided inner shadow: light top/left, dark bottom/right */}
         <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: innerRadius,
              boxShadow: [
                {
                  offsetX: shadow,
                  offsetY: shadow,
                  blurRadius: shadow *2.3,
                  color: isDark?'rgba(0,0,0,0.01)':'rgba(255,255,255,0.55)',
                  inset: true,
                },
                {
                  offsetX: -shadow,
                  offsetY: -shadow,
                  blurRadius: shadow *2.3,
                  color: isDark?'rgba(255,255,255,0.25)':'rgba(30,40,120,0.25)',
                  inset: true,
                },
              ],
            },
          ]}
        />

        {/* Children */}
         <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
      </View>  
    </LinearGradient>
  );
}
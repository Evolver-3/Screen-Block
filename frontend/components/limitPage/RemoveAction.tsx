import { StyleSheet,Pressable,Text,View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Trash2 } from 'lucide-react-native';

function RemoveAction({
  progress,
  onRemove,
}: {
  progress: SharedValue<number>;
  onRemove: () => void;
}) {
  const fadeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      progress.value,
      [0, 1],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <Animated.View 
      style={[{ flex: 1 ,flexDirection:"row",justifyContent:"space-between",width:"100%"}, fadeStyle]}>
        <View style={{flexGrow:1,width:"60%"}}/>
        <Pressable
          onPress={onRemove}
          style={styles.removeAction}>
            <Trash2
              size={20}
              color="#ffffff" />
            <Text
              style={styles.removeActionText}>
                Remove
            </Text>
        </Pressable>
    </Animated.View>
  );
}

export default RemoveAction


const styles=StyleSheet.create({
  removeAction:{
    width:60,
    flex:1,
    alignItems:'center',
    justifyContent:'center',
    gap:5,
    borderTopLeftRadius:20,
    borderBottomLeftRadius:20,
    backgroundColor:'#e85c52',
  },
  removeActionText:{
    color:'#ffffff',
    fontSize:12,
    fontWeight:'700',
  }
})
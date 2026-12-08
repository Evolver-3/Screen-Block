import { View, Text, StyleSheet, Modal, Pressable } from 'react-native'
import {useState, useEffect, useRef, ComponentRef, Dispatch, SetStateAction} from 'react'
import { BlurTargetView, } from 'expo-blur';
import { GlassSurface } from '../helper/GlassSurface';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ModalAnimate = (
  {visible,onRequestClose,app,onSave}:{visible:boolean,onRequestClose:()=>void,app:AppUsage[number]|null,onSave:(packageName:string,timeMs:number)=>void}) => {


  const targetRef=useRef<ComponentRef<typeof BlurTargetView>>(null)
  const insets=useSafeAreaInsets()

  //state for the data
  const [minutes, setMinutes] = useState(0);

  return (
      <Modal
        visible={visible}
        transparent={true}
        animationType="slide"
        onRequestClose={onRequestClose}>

        <View 
          style={styles.root}>
          <Pressable 
            style={StyleSheet.absoluteFill}
            onPress={onRequestClose}
          />
              
          <GlassSurface
            circle={false}
            height={280}
            blurTarget={targetRef}
            radius={20}
            intensity={90}
            shadow={400}
            frosted={true}
            style={{
              paddingBottom:Math.max(insets.bottom, 2)
            }}>

            <View 
              style={styles.editor}>
              <Text
                style={styles.editorTitle}>
                  {app?.name}
              </Text>

              <Text
                style={styles.sectionTitle}>
                  Daily limit
              </Text>
              
              {/* Time selection */}
              <View 
                style={styles.minuteSelector}>
                
                <Pressable
                  onPress={() => setMinutes(Math.max(15, minutes - 15))}
                >
                  <Text
                    style={styles.minuteAdjustment}>
                      −
                  </Text>
                </Pressable>
              
                <Text
                  style={styles.selectedLimit}>
                    {Math.floor(minutes / 60)}h {minutes % 60 ? `${minutes % 60}m` : ''}
                </Text>
              
                <Pressable
                  onPress={() => setMinutes(minutes + 15)}>
                  
                  <Text
                    style={styles.minuteAdjustment}>
                      ＋
                  </Text>
                </Pressable>
              </View>

    
            <Pressable style={styles.saveButton}
            onPress={()=>{
              if(!app)return;
              onSave(app.packageName,minutes *60_000)
            }}>
              <Text style={styles.saveButtonText}>Save limit</Text>
            </Pressable>
              </View>
              </GlassSurface>
              </View>
      </Modal>
  )
}

export default ModalAnimate

const styles=StyleSheet.create({
  root:{
    flex:1,
    justifyContent:"flex-end",
    backgroundColor:'rgba(0,0,0,0.35'
  },
  editor: {
    padding: 24,
    paddingTop: 12,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32
  },
  editorTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#17171b',
  },
  editorUsage: {
    color: '#55545d',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#46454e',
    marginTop: 16,
  },
  minuteSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  minuteAdjustment: {
    fontSize: 32,
  },
  selectedLimit: {
    fontSize: 42,
    fontWeight: '800',
    color: '#17171b',
  },
  presets: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  preset: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: '#f5f3ef',
  },
  selectedPreset: {
    backgroundColor: '#17171b',
  },
  presetText: {
    color: '#17171b',
    fontWeight: '600',
  },
  selectedPresetText: {
    color: 'white',
  },
  modeTitle: {
    fontWeight: '600',
    fontSize: 16,
    marginTop: 18,
    marginBottom: 10,
  },
  modeSelector: {
    flexDirection: 'row',
    padding: 5,
    borderRadius: 24,
    backgroundColor: '#e8f5ef',
  },
  modeOption: {
    flex: 1,
    padding: 13,
    borderRadius: 20,
    alignItems: 'center',
  },
  selectedModeOption: {
    backgroundColor: 'white',
  },
  modeText: {
    fontWeight: '600',
  },
  saveButton: {
    marginTop: 20,
    height: 62,
    borderRadius: 28,
    backgroundColor: '#17171b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
})
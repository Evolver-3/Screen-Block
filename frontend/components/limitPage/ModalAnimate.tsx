import { View, Text, StyleSheet, Modal, Pressable } from 'react-native'
import React,{useState, useRef, ComponentRef} from 'react'
import { initial } from '../../data';
import { BlurTargetView, } from 'expo-blur';
import { GlassSurface } from '../helper/GlassSurface';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ModalAnimate = ({visible,onRequestClose}:{visible:boolean,onRequestClose:()=>void}) => {
  const targetRef=useRef<ComponentRef<typeof BlurTargetView>>(null)
  const insets=useSafeAreaInsets()

  //state for the data
  const [app, setApp] = useState(initial[0]);
  const [minutes, setMinutes] = useState(90);
  const [mode, setMode] = useState('Overlay');
  return (
      <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onRequestClose}>

              <View style={styles.root}>
                <Pressable 
                style={StyleSheet.absoluteFill}
                onPress={onRequestClose}
                />
              
              <GlassSurface
              circle={false}
              height={440}
              blurTarget={targetRef}
              radius={20}
              intensity={90}
              shadow={400}
              frosted={true}
              style={{paddingBottom:Math.max(insets.bottom, 16)}}>
                <View style={styles.editor}>
            <Text style={styles.editorTitle}>{app.name}</Text>
            <Text style={styles.editorUsage}>Used {app.used} today</Text>
    
            <Text style={styles.sectionTitle}>Daily limit</Text>
            <View style={styles.minuteSelector}>
              <Pressable onPress={() => setMinutes(Math.max(15, minutes - 15))}>
                <Text style={styles.minuteAdjustment}>−</Text>
              </Pressable>
              <Text style={styles.selectedLimit}>
                {Math.floor(minutes / 60)}h {minutes % 60 ? `${minutes % 60}m` : ''}
              </Text>
              <Pressable onPress={() => setMinutes(minutes + 15)}>
                <Text style={styles.minuteAdjustment}>＋</Text>
              </Pressable>
            </View>
    
            <View style={styles.presets}>
              {[30, 60, 90, 120].map(m => (
                <Pressable
                  key={m}
                  onPress={() => setMinutes(m)}
                  style={[
                    styles.preset,
                    minutes === m && styles.selectedPreset,
                  ]}>
                  <Text
                    style={[
                      styles.presetText,
                      minutes === m && styles.selectedPresetText,
                    ]}>
                    {m < 60 ? `${m}m` : `${m / 60}h${m % 60 ? ' 30m' : ''}`}
                  </Text>
                </Pressable>
              ))}
            </View>
    
            <Text style={styles.modeTitle}>When time is up</Text>
            <View style={styles.modeSelector}>
              {['Overlay', 'Nudge'].map(m => (
                <Pressable
                  key={m}
                  onPress={() => setMode(m)}
                  style={[
                    styles.modeOption,
                    mode === m && styles.selectedModeOption,
                  ]}>
                  <Text style={styles.modeText}>{m}</Text>
                </Pressable>
              ))}
            </View>
    
            <Pressable style={styles.saveButton}>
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
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Wrapper from '../../components/helper/Wrapper';
import ModalAnimate from '../../components/limitPage/ModalAnimate';
import { initial } from '../../data';

export default function Limits() {
  //state for managin the tab 
  const [tabOpen,setTabOpen]=useState(false)


  // {() => {
  //             setApp(row);
  //             setMinutes(
  //               parseInt(row.limit) * 60 + (row.limit.includes('30') ? 30 : 0),
  //             );
  //           }}
  return (
    <Wrapper>

      <Text style={styles.title}>Limits</Text>

      <ScrollView 
      contentContainerStyle={styles.appList}
      showsVerticalScrollIndicator={false}
      >
        {initial.map(row => (
          <Pressable
            key={row.name}
            onPress={()=>setTabOpen(!tabOpen)}
            style={styles.appRow}>
            <View style={[styles.appIcon, { backgroundColor: row.color }]}>
              <Text style={styles.appLetter}>{row.letter}</Text>
            </View>
            <View style={styles.appDetails}>
              <Text style={styles.appName}>{row.name}</Text>
              <Text style={styles.appUsage}>Daily limit · used {row.used}</Text>
            </View>
            <Text style={styles.appLimit}>{row.limit}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ModalAnimate
      visible={tabOpen}
      onRequestClose={()=>setTabOpen(false)}/>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#17171b',
    margin: 20,
    marginTop: 32,
  },
  appList: {
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginBottom: 12,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1,
    borderColor: 'white',
  },
  appIcon: {
    width: 58,
    height: 58,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appLetter: {
    fontSize: 25,
    fontWeight: '700',
  },
  appDetails: {
    flex: 1,
    marginLeft: 12,
  },
  appName: {
    fontSize: 19,
    fontWeight: '700',
    color: '#17171b',
  },
  appUsage: {
    fontSize: 15,
    color: '#55545d',
  },
  appLimit: {
    fontSize: 18,
    fontWeight: '700',
  }
});

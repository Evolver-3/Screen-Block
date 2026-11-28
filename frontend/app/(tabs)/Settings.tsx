import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native'
import { router } from 'expo-router';
import Wrapper from '../../components/helper/Wrapper';
import { settingsData } from '../../data';
import { ChevronRight } from 'lucide-react-native';

const Settings = () => {
  return (
    <Wrapper>

     //Top Heading
      <View
        style={styles.topContent}>
          <Text style={styles.title}>Settings</Text>
      </View>

      //Scrolled App Data
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.appList}>
        {settingsData.map((setting)=>(

          //A Multi tabs for settings
          <View
          key={setting.title}
          style={styles.render}>

          //Content heading
            <Text style={
              styles.entryTitle
            }>{setting.title}</Text>

          //mapping the whole cards

            {setting.data.map((item)=>{

              //Stored icon value in a variable
              const Icon=item.icon;

              //Showing all the setting tab as UI
              return (
                <View className='flex-none'>
                <Pressable
                key={item.id}
                onPress={() => {
                  if (item.id === 'permissions') {
                    router.push('/(tabs)/AllowAccess');
                    return;
                  }

                  console.log(item.id);
                }}
                accessibilityRole="button"
                style={styles.settingRow}>

                  <View style={styles.rightcontent}>
                  <View style={styles.iconContainer}>
                    <Icon size={21} color="#5f4a3d"/>
                  </View>

                  <View style={styles.settingText}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text style={styles.itemDescription}>{item.description}</Text>
                  </View>
                  </View>

                  <ChevronRight size={18} color="#806a5c"/>
                </Pressable>
                </View>
              )
            })}


          </View>
        ))}
      </ScrollView>
    </Wrapper>
  )
}

export default Settings

const styles=StyleSheet.create({
  topContent:{
    marginTop:20,
    marginHorizontal:0,
    paddingHorizontal:20,
    paddingVertical:10,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#24201d',
  },
  appList: {
    paddingHorizontal: 0,
    paddingTop:18,
    paddingBottom:70,
  },
  render:{
    flexDirection:"column",
    rowGap:8,
    paddingHorizontal:10,
    marginBottom:20,
  },
  entryTitle:{
    fontSize:14,
    paddingLeft:8,
    marginBottom:4,
    fontWeight:"700",
    color:"#806a5c",
    letterSpacing:0.8,
  },
  settingRow:{
    flexDirection:"row",
    alignItems:"center",
    justifyContent:"space-between",
    paddingVertical:10,
    paddingHorizontal:12,
    backgroundColor:"#ffffff",
    borderRadius:18,
    borderWidth:1,
    borderColor:"rgba(95,74,61,0.10)",
  },
  settingRowPressed:{
    backgroundColor:"#f4efe7",
  },
  rightcontent:{
    flexDirection:"row",
    alignItems:"center"

  },
  iconContainer:{
    width:44,
    height:44,
    borderRadius:14,
    alignItems:"center",
    justifyContent:"center",
    backgroundColor:"#f1ebe3",
  },
  settingText:{
    marginHorizontal:12,
  },
  itemTitle:{
    fontSize:17,
    fontWeight:"700",
    color:"#24201d",
  },
  itemDescription:{
    marginTop:3,
    fontSize:13,
    lineHeight:18,
    color:"#6f6259",
  }
})

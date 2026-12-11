import { View, Text, Pressable, ScrollView, StyleSheet ,SectionList} from 'react-native'
import { router } from 'expo-router';
import Wrapper from '../../components/helper/Wrapper';
import { settingsData } from '../../data';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '../../hooks/useTheme';

const Settings = () => {
   
  const {colors}=useTheme()

    return (
    <Wrapper
     >
      <View style={styles.container}>
        <View style={[styles.topBar]}>
          <Text 
          style={[styles.topText,{color:colors.headText}]}>
          {"Settings"}
          </Text>
        </View>


        <SectionList
          sections={settingsData}
          showsVerticalScrollIndicator={false}
          style={{flex:1,paddingTop:8}}
          keyExtractor={item=>item.id}
          contentContainerStyle={styles.list}
          renderSectionHeader={({section:{title}})=>(
          <View
          style={{marginTop:10,paddingLeft:6}}>
            <Text
            style={[styles.groupHead,{color:colors.textsmall}]}>{title}</Text>
          </View>
        )}
      
            renderItem={({item})=>{

              const Icon=item.icon
              return(
              <View
              key={item.id}
              style={styles.render}
              >

                {/* Card Settings card Ui */}
                <Pressable
                  
                  // onPress={() => {
                  //   if (item.id === 'permissions') {
                  //     router.push('/AllowAccess');
                  //     return;
                  //   }else if(item.id==="notifications"){
                  //     router.push('/AllowNotification')
                  //   }
                  // }}
                  style={[styles.tile,{
                    backgroundColor:colors.cardColor,
                    borderColor:colors.border
                  }]}
                  accessibilityRole="button">

                    <View style={styles.rightContent}>
                      <View style={[styles.iconContainer,{
                        backgroundColor:colors.cardColor2,
                        borderColor:colors.borderNew
                      }]}>
                        <Icon size={21} color={colors.text}/>
                      </View>

                      <View style={styles.settingText}>
                        <Text style={[styles.itemTitle,{
                          color:colors.textBig
                        }]}>{item.title}</Text>
                        <Text style={[styles.itemDescription,{
                          color:colors.textsmall
                        }]}>{item.description}</Text>
                      </View>
                    </View>
                  <ChevronRight size={18} color={colors.iconBg}/>
                </Pressable>
              </View>
            )}}
        />

      </View>

    </Wrapper>
  )
}

export default Settings

const styles=StyleSheet.create({
  container:{
    flex:1,
    paddingHorizontal:18,
    paddingTop:15
  },
  list:{
    flexGrow:1,
    paddingBottom:100
  },
  topBar:{
    paddingLeft:0,
  },
  topText:{
    fontSize:28,
    fontWeight:600
  },
  render:{
    flexDirection:"column"
  },
  groupHead:{
    fontSize:14,
    fontWeight:500
  },
  tile:{
    flexDirection:"row",
    alignItems:"center",
    justifyContent:"space-between",
    padding:10,
    borderRadius:20,
    borderWidth:1,
    marginTop:10,
  },
  rightContent:{
    flexDirection:"row",
    alignItems:"center",
    justifyContent:"space-between",
    gap:20
  },
  iconContainer:{
    width:46,
    height:46,
    borderRadius:10,
    alignItems:"center",
    justifyContent:"center"
  },
  settingText:{
    flexDirection:"column",
    gap:2
  },
  itemTitle:{
    fontSize:17,
    fontWeight:"500",
  },
  itemDescription:{
    marginTop:3,
    fontSize:13,
    lineHeight:18
  }
})

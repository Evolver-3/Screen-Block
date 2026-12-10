import {useColorScheme} from 'nativewind'

export const useTheme=()=>{
  const {colorScheme}=useColorScheme()
  const isDark=colorScheme==="dark"

  return{
    isDark,
    colors: {
      background:isDark?"rgba(0,0,0,0.01)":"#ffffff",
      text: isDark ? '#f5f2ee' : '#24201d',
      muted: isDark ? '#d0c7bf' : '#6f6259',
      card: isDark ? 'rgba(34,35,40,0.9)' : 'rgba(255,253,248,0.92)',
      iconBg: isDark ? 'rgba(255,255,255,0.12)' : '#rgba(0,0,0,0.3)',
      headText:isDark?'rgba(255,255,255,0.9)':"rgba(0,0,0,0.7)",
      cardColor:isDark?"rgba(0,0,0,0.4)":"#fffdf9",
      border:isDark?"rgba(0,0,0,0.6)":"#e9e2d9",
      borderNew:isDark?"#rgba(0,0,0,0.2)":"#e7e0d7",
      smallBg:isDark?"#000000":"#ffffff",
      searchBg:isDark?"rgba(0,0,0,0.3)":"#fffdf9"
      
    },
  }
}

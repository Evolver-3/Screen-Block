import { Home, ChartNoAxesCombinedIcon, Settings,SunMoonIcon, SunDimIcon, Moon,  PlusSquareIcon,  Palette,
  Clock,
  Bell,
  CalendarClock,
  ShieldCheck,
  Smartphone,
  UserRound,
  LockKeyhole,
  CircleHelp,
  FileText,} from 'lucide-react-native'
import Insta from '@/assets/expo.icon/Assets/Insta.svg'
import Facebook from '@/assets/expo.icon/Assets/Facebook.svg'
import Yt from '@/assets/expo.icon/Assets/Yt.svg'
import Chrome from '@/assets/expo.icon/Assets/Chrome.svg'


export const ThemeData=[
  {
    id:1,
    text:"Follow System",
    symbol:SunMoonIcon,
    scheme:"system"
  },
  {
    id:2,
    text:"Light mode",
    symbol:SunDimIcon,
    scheme:"light"
  },
  {
    id:3,
    text:"Dark mode",
    symbol:Moon,
    scheme:"dark"
  }
]

export const bottomTabData:bottomTabDataProps[] = [
  {
    id: 1,
    name: "Home",
    text: "Home",
    icon:Home
  },
  {
    id: 2,
    name: "Limits",
    text: "Limits",
    icon:ChartNoAxesCombinedIcon
  },
  {
    id: 3,
    name: "Settings",
    text: "Setting",
    icon: Settings
  },
  {
    id:4,
    name:"PickApps",
    text:"PickApps",
    icon:PlusSquareIcon
  }
]

export const pages=[
  {
    title:'Take back your time',
    body:'Set a daily limit for any app. When time’s up, ScreenBlock steps in.'
  },
  {
    title:'See where your time goes',
    body:'See how much time you spend in your favorite apps and spot where your day goes.'
  },{
    title:'Show a pause when time’s up',
    body:'When you reach a limit, ScreenBlock gives you a gentle pause and helps you get back to what matters.'
  }
];


export const socialIcons=[
  {
    "name":"Facebook",
    "icon":Facebook
  },
  {
    "name":"Youtube",
    "icon":Yt
  },
  {
    "name":"Chrome",
    "icon":Chrome
  },
  {
    "name":"Insta",
    "icon":Insta
  }
]

export const svgIcons=[Insta, Facebook, Yt, Chrome]

//Limit page app data 

export const initial = [
  { name: 'Instagram', letter: 'I', color: '#ff8969', limit: '1h 30m', used: '1h 22m' },
  { name: 'YouTube', letter: 'Y', color: '#ffd166', limit: '2h', used: '1h 05m' },
  { name: 'Chrome', letter: 'C', color: '#8185ff', limit: '1h', used: '42m' },
  { name: 'WhatsApp', letter: 'W', color: '#36d2ae', limit: '45m', used: '31m' },
];

export const settingsData = [
  {
    title: 'Preferences',
    data: [
      {
        id: 'appearance',
        title: 'Appearance',
        description: 'Theme and visual preferences',
        icon: Palette,
      },
      {
        id: 'screen-time',
        title: 'Screen-time goals',
        description: 'Daily limits and usage goals',
        icon: Clock,
      },
      {
        id: 'notifications',
        title: 'Notifications',
        description: 'Manage alerts and reminders',
        icon: Bell,
      },
      {
        id: 'focus-schedule',
        title: 'Focus schedules',
        description: 'Configure automatic focus periods',
        icon: CalendarClock,
      },
    ],
  },

  {
    title: 'App Access',
    data: [
      {
        id: 'permissions',
        title: 'Permissions',
        description: 'Manage device permissions',
        icon: ShieldCheck,
      },
      {
        id: 'app-management',
        title: 'App management',
        description: 'Manage blocked and excluded apps',
        icon: Smartphone,
      },
    ],
  },

  {
    title: 'Account',
    data: [
      {
        id: 'profile',
        title: 'Profile',
        description: 'Manage your account information',
        icon: UserRound,
      },
      {
        id: 'privacy',
        title: 'Privacy',
        description: 'Manage your data and privacy',
        icon: LockKeyhole,
      },
    ],
  },

  {
    title: 'Support',
    data: [
      {
        id: 'help',
        title: 'Help & Support',
        description: 'Get help with ScreenBlock',
        icon: CircleHelp,
      },
      {
        id: 'legal',
        title: 'Legal',
        description: 'Privacy policy and terms of service',
        icon: FileText,
      },
    ],
  },
] as const;
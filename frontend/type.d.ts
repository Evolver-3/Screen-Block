
declare module "*.svg" {
  import React from "react";
  import { SvgProps } from "react-native-svg";
  const content: React.FC<SvgProps>;
  export default content;
}

declare global{

type bottomTabDataProps={
  id:number 
  name:string 
  text:string 
  icon:LucideIcon
}

//Glass Props

type BaseProps = {
  blurTarget: RefObject<ComponentRef<typeof BlurTargetView> | null>;
  intensity?: number;
  style?: StyleProp<ViewStyle>;        
  contentStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
  shadow?:number;
  frosted?:boolean
};

type CircleProps = BaseProps & {
  circle: true;
  size: number;
};

type RectProps = BaseProps & {
  circle?: false;
  width?: number;
  height?: number;
  radius?: number;
};

type GlassProps = CircleProps | RectProps;

//Gooey Indicator props

type GooeyPageIndicatorProps = {
  activeIndex: number;
  pageCount: number;
};

}

export {}
export function TimeConvert(totalMs:number){
  const totalSecond=Math.floor(totalMs/1000)
  const hrs=Math.floor(totalSecond/3600)
  const min=Math.floor((totalSecond%3600)/60)
  

  return  `${hrs}h ${min}m`
}
import React from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import MessageBubble from "../components/MessageBubble";
import { accents, defaults, useAppearance } from "../context/AppearanceContext";

export default function ChatAppearanceScreen() {
  const router=useRouter();
  const {theme:t,update,status}=useAppearance();
  const back=()=>router.canGoBack()?router.back():router.replace("/settings");
  const label=[s.label,{color:t.highlight}];
  const panel=[s.panel,{backgroundColor:t.panel}];
  const pending=status==="reading";
  return (
    <SafeAreaView style={{flex:1,backgroundColor:t.header}} edges={["top","left","right"]}>
      <StatusBar style="light"/>
      <View style={s.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to settings" onPress={back} style={s.action}>
          <Ionicons name="arrow-back" color="white" size={26}/>
        </Pressable>
        <Text style={s.heading} numberOfLines={1}>Chat Appearance</Text>
        <Pressable disabled={pending} accessibilityRole="button" onPress={()=>update(defaults)} style={s.action}>
          <Text style={s.reset}>Reset</Text>
        </Pressable>
      </View>
      <SafeAreaView style={{flex:1,backgroundColor:t.bg}} edges={["bottom"]}>
        <ScrollView contentContainerStyle={{paddingBottom:18}}>
          <View style={[s.preview,{backgroundColor:t.wall}]}>
            <MessageBubble message={{id:"preview-1",chatId:"preview",isMine:false,time:"10:14 AM",text:"How does this look?"}}/>
            <MessageBubble message={{id:"preview-2",chatId:"preview",isMine:true,isRead:true,time:"10:15 AM",text:"Looks great!"}}/>
          </View>
          <View style={panel}>
            <Text style={label}>Theme</Text>
            <View style={s.line}>
              {["Light","Dark"].map((name,i)=>{
                const selected=t.dark===(i===1);
                return <Pressable key={name} disabled={pending} accessibilityRole="radio"
                  accessibilityLabel={name} accessibilityState={{checked:selected}}
                  onPress={()=>update({dark:i===1})}
                  style={[s.mode,{borderColor:selected?t.highlight:t.bg,backgroundColor:selected?t.sent:t.bg}]}>
                  <Ionicons name={i?"moon-outline":"sunny-outline"} size={21} color={selected?t.highlight:t.hint}/>
                  <Text style={{fontSize:16,color:t.ink,fontWeight:"500"}}>{name}</Text>
                </Pressable>;
              })}
            </View>
          </View>
          <View style={panel}>
            <Text style={label}>Accent color · {accents[t.accent].name}</Text>
            <View style={s.colors}>
              {accents.map((a,i)=>(
                <Pressable key={a.name} disabled={pending} accessibilityLabel={a.name} accessibilityRole="radio"
                  accessibilityState={{checked:t.accent===i}} onPress={()=>update({accent:i})}
                  style={[s.circle,{borderColor:t.accent===i?t.highlight:"transparent"}]}>
                  <View style={[s.dot,{backgroundColor:t.dark?a.night:a.day}]}>
                    {t.accent===i && <Ionicons name="checkmark" size={21} color={t.dark?"#12202B":"white"}/>}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
          <View style={panel}>
            <Text style={label}>Message text size</Text>
            <View style={s.sizeRow}>
              {[-1,1].map(step=>{
                const disabled=pending || (step<0?t.size<=12:t.size>=24);
                return <React.Fragment key={step}>
                  {step===1 && <Text accessibilityLiveRegion="polite" style={{fontSize:19,color:t.ink,fontWeight:"600"}}>{t.size}</Text>}
                  <Pressable accessibilityRole="button" accessibilityLabel={step<0?"Smaller":"Larger"} disabled={disabled}
                    onPress={()=>update(previous=>({size:previous.size+step}))}
                    style={[s.action,{backgroundColor:t.sent,borderRadius:23,opacity:disabled?0.4:1}]}>
                    <Ionicons name={step<0?"remove":"add"} color={t.highlight} size={25}/>
                  </Pressable>
                </React.Fragment>;
              })}
            </View>
          </View>
          {status==="failed" ? <Pressable onPress={()=>update({})}>
            <Text style={[s.note,{color:t.highlight}]}>Storage unavailable. Tap to save again.</Text>
          </Pressable> : <Text style={[s.note,{color:t.hint}]}>
            {pending?"Loading…":status==="saving"?"Saving…":"Saved on this device"}
          </Text>}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaView>
  );
}
const s=StyleSheet.create({
  bar:{flexDirection:"row",alignItems:"center",paddingHorizontal:8,minHeight:58,gap:7},
  action:{minWidth:46,minHeight:46,alignItems:"center",justifyContent:"center"},
  heading:{flex:1,color:"white",fontSize:19,fontWeight:"600"},
  reset:{color:"white",fontSize:15,fontWeight:"600"},
  preview:{paddingHorizontal:16,paddingVertical:14},
  panel:{paddingHorizontal:16,paddingVertical:13,marginBottom:8},
  label:{fontSize:15,fontWeight:"600",marginBottom:10},
  line:{flexDirection:"row",gap:12},
  mode:{flex:1,minHeight:46,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:9,borderRadius:12,borderWidth:1.5},
  colors:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between",rowGap:6},
  circle:{width:44,height:44,borderWidth:2,borderRadius:22,alignItems:"center",justifyContent:"center"},
  dot:{width:34,height:34,alignItems:"center",justifyContent:"center",borderRadius:17},
  sizeRow:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  note:{padding:12,fontSize:14,textAlign:"center"},
});

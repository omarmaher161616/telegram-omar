import { useMessages } from "../context/MessagesContext";
import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable, Image, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { getSharedMedia } from "../data/sharedMedia";

const tabs = ["Media", "Files", "Links"] as const;
type Tab = typeof tabs[number];

export default function SharedMediaScreen() {
  const { chats } = useMessages();
  const router = useRouter();
  const { id = "" } = useLocalSearchParams<{ id?: string }>();
  const { chat, photos, files, links } = useMemo(() => getSharedMedia(id, chats), [id, chats]);
  const [tab, setTab] = useState<Tab>("Media");
  const [expanded, setExpanded] = useState<number | null>(null);
  const back = () => router.canGoBack() ? router.back() : router.replace("/chat-list");
  return (
    <SafeAreaView style={s.page} edges={["top","left","right"]}>
      <StatusBar style="light" />
      <View style={s.bar}>
        <Pressable onPress={back} hitSlop={12} accessibilityLabel="Go back" accessibilityRole="button">
          <Ionicons name="arrow-back" color="white" size={26}/>
        </Pressable>
        <View style={{flex:1}}>
          <Text style={s.title}>Shared Media</Text>
          <Text style={s.subtitle} numberOfLines={1}>{chat?.name ?? "Conversation unavailable"}</Text>
        </View>
        {chat && <View style={[s.avatar, {backgroundColor:chat.avatarColor}]}>
          <Text style={s.initials}>{chat.initials}</Text>
        </View>}
      </View>
      <SafeAreaView style={s.body} edges={["bottom"]}>
        {!chat ? <Text style={s.label}>Go back and select a conversation.</Text> : <>
          <View style={s.tabs}>
            {tabs.map(t => (
              <Pressable key={t} accessibilityRole="tab" accessibilityState={{selected:t===tab}}
                onPress={() => {setTab(t);setExpanded(null);}} style={s.tab}>
                <Text style={[s.tabName, t===tab && s.active]}>{t}</Text>
                {t===tab && <View style={s.underline}/>}
              </Pressable>
            ))}
          </View>
          <ScrollView key={tab} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:20}}>
            <Text style={s.label}>May 2026   ·   {tab==="Media" ? photos.length+" photos" : tab==="Files" ? files.length+" files" : links.length+" links"}</Text>
            {tab==="Media" && <View style={s.grid}>
              {photos.map(p => (
                <Pressable key={p.id} style={({pressed})=>[s.tile, pressed && s.pressed]}
                  accessibilityRole="imagebutton" accessibilityLabel={p.title}
                  onPress={() => router.push({pathname:"/media-viewer", params:{id,photoId:p.id}})}>
                  <Image source={p.image} resizeMode="cover" style={s.photo}/>
                </Pressable>
              ))}
            </View>}
            {tab==="Files" && files.map((f,i)=>(
              <Pressable key={f.title} accessibilityRole="button" accessibilityState={{expanded:expanded===i}}
                style={({pressed})=>[s.row,pressed && s.touched]}
                onPress={()=>setExpanded(expanded===i ? null : i)}>
                <View style={[s.file,{backgroundColor:f.color}]}>
                  <Text style={s.ext}>{f.ext}</Text>
                </View>
                <View style={s.content}>
                  <Text style={s.name}>{f.title}</Text>
                  <Text style={s.detail}>{f.size}  ·  {f.date}</Text>
                  {expanded===i && <Text style={s.detail}>{f.note}</Text>}
                </View>
                <Ionicons name={expanded===i ? "chevron-up" : "chevron-down"} color="#8497A6" size={19}/>
              </Pressable>
            ))}
            {tab==="Links" && links.map(link=>(
              <View key={link.url} style={s.row}>
                <Image source={link.image} style={s.thumb}/>
                <View style={s.content}>
                  <Text style={s.name}>{link.title}</Text>
                  <Text style={s.detail}>{link.note}</Text>
                  <Text selectable style={s.url}>{link.url}</Text>
                  <Text style={s.date}>{link.date}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </>}
      </SafeAreaView>
    </SafeAreaView>
  );
}

const s=StyleSheet.create({
  page:{flex:1,backgroundColor:"#517DA2"},
  body:{flex:1,backgroundColor:"white"},
  bar:{minHeight:62,flexDirection:"row",alignItems:"center",gap:16,paddingHorizontal:17,paddingVertical:8},
  title:{fontSize:20,fontWeight:"600",color:"white"},
  subtitle:{color:"#E1EFF9",fontSize:14,marginTop:2},
  avatar:{width:40,height:40,borderRadius:20,justifyContent:"center",alignItems:"center"},
  initials:{fontSize:16,color:"white",fontWeight:"600"},
  tabs:{flexDirection:"row",borderBottomWidth:StyleSheet.hairlineWidth,borderColor:"#DCE4EA"},
  tab:{flex:1,minHeight:50,justifyContent:"center",alignItems:"center"},
  tabName:{fontSize:16,fontWeight:"600",color:"#687D8C"},
  active:{color:"#238CCD"},
  underline:{position:"absolute",height:3,width:"58%",bottom:0,backgroundColor:"#299EDB",borderTopLeftRadius:3,borderTopRightRadius:3},
  label:{color:"#537892",fontWeight:"600",fontSize:14,backgroundColor:"#F1F5F8",paddingVertical:11,paddingHorizontal:16},
  grid:{flexDirection:"row",flexWrap:"wrap"},
  tile:{width:"33.333%",aspectRatio:1,padding:1},
  photo:{width:"100%",height:"100%"},
  pressed:{opacity:0.68},
  row:{flexDirection:"row",alignItems:"center",gap:13,paddingHorizontal:15,paddingVertical:15,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:"#DAE3E9"},
  touched:{backgroundColor:"#EDF5FA"},
  file:{width:51,height:51,borderRadius:14,alignItems:"center",justifyContent:"center"},
  ext:{fontSize:14,fontWeight:"700",color:"white"},
  content:{flex:1,gap:4},
  name:{fontSize:16,color:"#20303C",fontWeight:"600"},
  detail:{fontSize:14,lineHeight:20,color:"#657984"},
  thumb:{width:62,height:62,borderRadius:10,alignSelf:"flex-start"},
  date:{color:"#718796",fontSize:12},
  url:{color:"#217FBD",fontSize:14},
});

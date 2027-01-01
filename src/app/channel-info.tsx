import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, Switch } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useMessages } from "../context/MessagesContext";
import { channelInfo } from "../data/channelData";

export default function ChannelInfoScreen() {
  const router = useRouter();
  const { id = "" } = useLocalSearchParams<{ id?: string }>();
  const { chats, setChannelNotifications } = useMessages();
  const channel = chats.find(room => room.type === "channel" && room.id === id);
  const info = channelInfo(id);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  function back() {
    if (router.canGoBack()) router.back();
    else if (channel) router.replace({ pathname: "/channel-feed", params: { id } });
    else router.replace("/chat-list");
  }

  async function changeNotifications(enabled: boolean) {
    if (saving) return;
    setSaving(true);
    setFailed(false);
    try {
      await setChannelNotifications(id, enabled);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  if (!channel) return (
    <SafeAreaView style={s.missing}>
      <Text style={s.name}>Channel unavailable</Text>
      <Pressable accessibilityRole="button" onPress={back}>
        <Text style={s.link}>Go Back</Text>
      </Pressable>
    </SafeAreaView>
  );

  const enabled = !channel.isMuted;
  return (
    <SafeAreaView edges={["top","left","right"]} style={s.page}>
      <StatusBar style="light" />
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={back} style={s.back}>
          <Ionicons name="arrow-back" size={26} color="white" />
        </Pressable>
        <Text style={s.title}>Channel Info</Text>
      </View>
      <SafeAreaView style={s.body} edges={["bottom"]}>
        <ScrollView contentContainerStyle={s.content}>
          <View style={s.hero}>
            <View style={[s.avatar, { backgroundColor: channel.avatarColor }]}>
              <Ionicons name="megaphone" size={48} color="white" />
            </View>
            <Text style={s.channelName}>{channel.name}</Text>
            <Text style={s.subscribers}>{info.subscribers}</Text>
          </View>

          <View style={s.panel}>
            <Text style={s.label}>Description</Text>
            <Text selectable style={s.description}>{channel.localChannel ? (channel.localChannel.description || "No description yet") : info.description}</Text>
            <View style={s.line}/>
            <View style={s.row}>
              <Ionicons name="link-outline" color="#6D8598" size={24}/>
              <View style={s.flex}>
                <Text selectable style={s.link}>{info.link}</Text>
                <Text style={s.note}>Public link</Text>
              </View>
            </View>
          </View>

          <View style={s.panel}>
            <View style={s.row}>
              <Ionicons name={enabled ? "notifications-outline" : "notifications-off-outline"}
                size={24} color={enabled ? "#268DC9" : "#718695"} />
              <View style={s.flex}>
                <Text style={s.name}>Notifications</Text>
                <Text accessibilityLiveRegion="polite" style={s.note}>
                  {saving ? "Saving..." : enabled ? "On" : "Off"}
                </Text>
              </View>
              <Switch accessibilityLabel="Channel notifications" value={enabled}
                onValueChange={changeNotifications} disabled={saving}
                trackColor={{false:"#CFDAE1",true:"#9AD9FB"}}
                thumbColor={enabled ? "#2AABEE" : "#FFFFFF"}/>
            </View>
            {failed && <Text accessibilityRole="alert" style={s.error}>
              Could not save this change. Please try again.
            </Text>}
          </View>

          <Pressable accessibilityRole="button" onPress={back}
            style={({pressed})=>[s.returnButton,pressed && s.pressed]}>
            <Ionicons name="megaphone-outline" size={21} color="white"/>
            <Text style={s.returnTitle}>Back to feed</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#517DA2"},
  flex:{flex:1},
  missing:{flex:1,justifyContent:"center",alignItems:"center",gap:18},
  header:{flexDirection:"row",alignItems:"center",gap:12,paddingHorizontal:8,minHeight:56},
  back:{width:46,height:46,alignItems:"center",justifyContent:"center"},
  title:{fontSize:20,fontWeight:"600",color:"white"},
  body:{flex:1,backgroundColor:"#EEF3F6"},
  content:{paddingBottom:30},
  hero:{alignItems:"center",paddingHorizontal:20,paddingTop:8,paddingBottom:25,backgroundColor:"#517DA2"},
  avatar:{width:96,height:96,borderRadius:48,borderWidth:3,borderColor:"#FFFFFF55",alignItems:"center",justifyContent:"center"},
  channelName:{fontSize:24,fontWeight:"600",color:"white",textAlign:"center",marginTop:14},
  subscribers:{color:"#E3F2FF",fontSize:15,marginTop:6},
  panel:{backgroundColor:"white",marginBottom:9,paddingHorizontal:18},
  label:{fontSize:16,color:"#337EAD",fontWeight:"600",marginTop:17},
  description:{fontSize:16,color:"#213545",lineHeight:24,paddingVertical:12},
  line:{height:StyleSheet.hairlineWidth,backgroundColor:"#DDE6EB"},
  row:{flexDirection:"row",alignItems:"center",gap:15,paddingVertical:16},
  name:{fontSize:17,color:"#203240",fontWeight:"500"},
  note:{fontSize:14,color:"#677E8D",marginTop:4},
  link:{fontSize:16,color:"#247FB8"},
  error:{color:"#B33838",paddingBottom:14},
  returnButton:{alignItems:"center",justifyContent:"center",gap:10,flexDirection:"row",
    marginHorizontal:18,marginTop:12,minHeight:50,borderRadius:12,backgroundColor:"#288BCC"},
  returnTitle:{fontSize:16,fontWeight:"600",color:"white"},
  pressed:{opacity:0.8},
});

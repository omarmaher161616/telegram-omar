import React, { useState } from "react";
import { View, ScrollView, Text, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSession } from "../context/SessionContext";

type Icon = React.ComponentProps<typeof Ionicons>["name"];

function AccountRow({ icon, value, label }: { icon: Icon; value: string; label: string }) {
  return (
    <View style={s.row}>
      <Ionicons name={icon} color="#768C9C" size={24}/>
      <View style={s.flex}>
        <Text selectable style={s.value}>{value}</Text>
        <Text style={s.note}>{label}</Text>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const { phoneNumber, logout } = useSession();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  function back() {
    if (busy) return;
    if (confirm) { setConfirm(false); return; }
    if (router.canGoBack()) router.back();
    else router.replace("/chat-list");
  }

  async function signOut() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await logout();
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  return (
    <SafeAreaView edges={["top","left","right"]} style={s.page}>
      <StatusBar style="light" />
      <View style={s.header}>
        <Pressable disabled={busy} onPress={back} accessibilityRole="button" accessibilityLabel="Back" style={s.back}>
          <Ionicons name="arrow-back" size={26} color="white"/>
        </Pressable>
        <Text style={s.heading}>Settings</Text>
      </View>
      <SafeAreaView style={s.body} edges={["bottom"]}>
        <ScrollView contentContainerStyle={s.scroll}>
          <View style={s.profile}>
            <View style={s.avatar}><Text style={s.initials}>OH</Text></View>
            <View style={s.flex}>
              <Text style={s.name}>Omar Al-Hatto</Text>
              <Text style={s.online}>online</Text>
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.label}>Account</Text>
            <AccountRow icon="call-outline" label="Phone number" value={phoneNumber}/>
            <View style={s.rule}/>
            <AccountRow icon="at-outline" label="Username" value="@omar_alhatto"/>
          </View>

          <View style={s.section}>
            <Text style={s.label}>Chats</Text>
            <Pressable accessibilityLabel="Chat Appearance" accessibilityRole="button"
              disabled={busy} onPress={() => { setConfirm(false); router.push("/chat-appearance"); }}
              style={({pressed})=>[s.row,pressed && s.pressed]}>
              <Ionicons name="color-palette-outline" size={25} color="#3687BD"/>
              <View style={s.flex}>
                <Text style={s.value}>Chat Appearance</Text>
                <Text style={s.note}>Theme, accent color and text size</Text>
              </View>
              <Ionicons name="chevron-forward" color="#859BA9" size={20}/>
            </Pressable>
          </View>

          <View style={s.section}>
            <Text style={s.label}>Session</Text>
            {!confirm ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Log Out"
                onPress={()=>{setFailed(false);setConfirm(true);}}
                style={({pressed})=>[s.row,pressed && s.pressed]}>
                <Ionicons name="log-out-outline" size={25} color="#C83A42"/>
                <Text style={[s.value,s.red]}>Log Out</Text>
              </Pressable>
            ) : (
              <View style={s.prompt}>
                <Text style={s.value}>Log out on this device?</Text>
                <Text style={s.note}>Your local chats will still be here when you sign in with the same number.</Text>
                {failed && <Text accessibilityRole="alert" style={s.red}>Could not log out. Try again.</Text>}
                <View style={s.actions}>
                  <Pressable disabled={busy} onPress={()=>setConfirm(false)} accessibilityRole="button" style={s.action}>
                    <Text style={s.cancel}>Cancel</Text>
                  </Pressable>
                  <Pressable disabled={busy} onPress={signOut} accessibilityRole="button"
                    accessibilityLabel="Confirm logout" style={s.action}>
                    <Text style={s.red}>{busy ? "Logging out..." : "Log Out"}</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#517DA2"},
  body:{flex:1,backgroundColor:"#EDF2F6"},
  scroll:{paddingBottom:30},
  flex:{flex:1},
  header:{minHeight:56,flexDirection:"row",alignItems:"center",gap:12,paddingHorizontal:8},
  back:{width:46,height:46,justifyContent:"center",alignItems:"center"},
  heading:{fontSize:20,fontWeight:"600",color:"white"},
  profile:{flexDirection:"row",alignItems:"center",paddingHorizontal:20,paddingTop:10,paddingBottom:24,gap:18,backgroundColor:"#517DA2"},
  avatar:{width:78,height:78,borderRadius:39,justifyContent:"center",alignItems:"center",backgroundColor:"#F1A34B",borderWidth:2,borderColor:"#FFFFFF55"},
  initials:{fontSize:29,fontWeight:"600",color:"white"},
  name:{fontSize:22,fontWeight:"600",color:"white"},
  online:{fontSize:15,color:"#E0F0FF",marginTop:5},
  section:{backgroundColor:"white",marginBottom:9},
  label:{fontSize:15,fontWeight:"600",color:"#2D7EAE",paddingHorizontal:19,paddingTop:15,paddingBottom:3},
  row:{flexDirection:"row",alignItems:"center",minHeight:65,paddingHorizontal:20,paddingVertical:12,gap:19},
  value:{fontSize:17,color:"#1F303C",fontWeight:"500"},
  note:{fontSize:14,color:"#657B8A",lineHeight:20,marginTop:3},
  rule:{height:StyleSheet.hairlineWidth,marginLeft:63,backgroundColor:"#D8E4ED"},
  pressed:{backgroundColor:"#EFF6FC"},
  red:{color:"#C83A42",fontWeight:"600",fontSize:16},
  prompt:{padding:18,gap:5},
  actions:{flexDirection:"row",justifyContent:"flex-end",gap:10},
  action:{padding:12},
  cancel:{color:"#267FBA",fontWeight:"600",fontSize:16},
});

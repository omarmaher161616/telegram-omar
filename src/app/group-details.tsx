import React, { useRef, useState } from "react";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { contactData, type Contact } from "../data/contactData";
import { useMessages } from "../context/MessagesContext";

const palette = ["#518BC8", "#198A80", "#8961BB", "#CC6452", "#B74F85"];

export default function GroupDetailsScreen() {
  const router = useRouter();
  const { createGroup } = useMessages();
  const { memberIds = "" } = useLocalSearchParams<{memberIds?: string}>();
  const members = Array.from(new Set(memberIds.split(",")))
    .map(id => contactData.find(person => person.id === id))
    .filter((person): person is Contact => !!person);
  const [name, setName] = useState("");
  const [color, setColor] = useState(palette[0]);
  const [saving, setSaving] = useState(false);
  const locked = useRef(false);
  const [error, setError] = useState("");
  const ready = !!name.trim() && members.length > 0 && !saving;
  function back() {
    if (locked.current) return;
    if (router.canGoBack()) router.back();
    else router.replace("/select-members");
  }

  async function submit() {
    if (!ready || locked.current) return;
    locked.current = true;
    Keyboard.dismiss();
    setSaving(true);
    setError("");
    let id: string;
    try {
      id = await createGroup(name, members.map(person => person.id), color);
    } catch {
      locked.current = false;
      setSaving(false);
      setError("Could not save the group. Please try again.");
      return;
    }
    // Remove the compose flow from the history before opening the new chat.
    router.dismissTo("/chat-list");
    router.push({ pathname: "/group-chat", params: { id } });
  }

  return (
    <SafeAreaView style={s.page} edges={["top","left","right"]}>
      <StatusBar style="light"/>
      <View style={s.bar}>
        <Pressable onPress={back} disabled={saving} accessibilityRole="button"
          accessibilityLabel="Edit members" style={s.action}>
          <Ionicons name="arrow-back" size={26} color="white"/>
        </Pressable>
        <Text style={s.title}>New Group</Text>
        <Pressable onPress={submit} disabled={!ready} accessibilityRole="button"
          accessibilityLabel="Create" accessibilityState={{disabled: !ready}}
          style={[s.action,!ready && s.disabled]}>
          {saving ? <ActivityIndicator color="white"/> : <Text style={s.create}>Create</Text>}
        </Pressable>
      </View>
      <KeyboardAvoidingView style={s.body} behavior={Platform.OS==="ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom:48}}>
          <View style={s.panel}>
            <View style={s.row}>
              <View style={[s.avatar,{backgroundColor:color}]}>
                <Ionicons name={name.trim() ? "people" : "camera-outline"} color="white" size={32}/>
              </View>
              <View style={s.flex}>
                <Text style={s.label}>Group name</Text>
                <TextInput accessibilityLabel="Group name" placeholder="Enter group name"
                  placeholderTextColor="#8496A4" value={name} editable={!saving} maxLength={60}
                  onChangeText={setName} style={s.input} returnKeyType="done"
                  onSubmitEditing={submit} selectionColor="#289FDD"/>
              </View>
            </View>
            <View style={s.palette}>
              {palette.map((item,i) => (
                <Pressable key={item} accessibilityRole="radio" disabled={saving}
                  accessibilityState={{checked:item===color}} accessibilityLabel={"Avatar color "+(i+1)}
                  style={s.swatch} onPress={()=>setColor(item)}>
                  <View style={[s.dot,{backgroundColor:item}]}>
                    {color===item && <Ionicons name="checkmark" size={20} color="white"/>}
                  </View>
                </Pressable>
              ))}
            </View>
            {!!error && <Text style={s.error}>{error}</Text>}
          </View>
          <View style={s.summary}>
            <Text style={s.label}>Members ({members.length + 1})</Text>
            <Pressable disabled={saving} onPress={back} accessibilityRole="button" hitSlop={10}>
              <Text style={s.label}>Edit</Text>
            </Pressable>
          </View>
          {!members.length && <Text style={s.error}>Choose at least one contact to continue.</Text>}
          {[{id:"self",name:"Omar Al-Hatto",initials:"OH",avatarColor:"#F1A34B",status:"You · Admin"},...members]
            .map(person=>(
              <View key={person.id} style={s.member}>
                <View style={[s.badge,{backgroundColor:person.avatarColor}]}>
                  <Text style={s.initials}>{person.initials}</Text>
                </View>
                <View style={s.flex}>
                  <Text style={s.name}>{person.name}</Text>
                  <Text style={s.status}>{person.status}</Text>
                </View>
              </View>
            ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s=StyleSheet.create({
  page:{flex:1,backgroundColor:"#517DA2"},
  body:{flex:1,backgroundColor:"#EFF4F7"},
  flex:{flex:1},
  bar:{minHeight:60,flexDirection:"row",alignItems:"center",gap:8,paddingHorizontal:7},
  action:{minHeight:46,minWidth:46,paddingHorizontal:9,alignItems:"center",justifyContent:"center"},
  title:{flex:1,fontSize:20,fontWeight:"600",color:"white"},
  create:{fontSize:17,color:"white",fontWeight:"600"},
  disabled:{opacity:0.43},
  panel:{backgroundColor:"white",paddingHorizontal:18,paddingTop:22,paddingBottom:12},
  row:{flexDirection:"row",gap:16,alignItems:"center"},
  avatar:{width:68,height:68,borderRadius:34,alignItems:"center",justifyContent:"center"},
  label:{color:"#307EB1",fontSize:15,fontWeight:"600"},
  input:{minHeight:45,fontSize:18,color:"#203340",borderBottomColor:"#309EDA",borderBottomWidth:1.5},
  palette:{flexDirection:"row",justifyContent:"center",marginTop:13},
  swatch:{width:45,height:45,alignItems:"center",justifyContent:"center"},
  dot:{width:30,height:30,borderRadius:15,alignItems:"center",justifyContent:"center"},
  summary:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",paddingHorizontal:18,paddingVertical:14},
  member:{flexDirection:"row",alignItems:"center",gap:14,paddingVertical:12,paddingHorizontal:18,backgroundColor:"white",borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:"#DCE6EC"},
  badge:{width:46,height:46,borderRadius:23,alignItems:"center",justifyContent:"center"},
  initials:{fontSize:17,color:"white",fontWeight:"600"},
  name:{fontSize:17,fontWeight:"600",color:"#20313E"},
  status:{marginTop:3,fontSize:14,color:"#627A8B"},
  error:{padding:12,color:"#BD3434"},
});

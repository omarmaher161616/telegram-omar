import React, { useRef, useState } from "react";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMessages } from "../context/MessagesContext";

const colors = ["#2988C7", "#168675", "#815BBF", "#CC6548", "#BA4F81"];

export default function CreateChannelScreen() {
  const router = useRouter();
  const { createChannel } = useMessages();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(colors[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const lock = useRef(false);
  const ready = !!name.trim() && !saving;

  function back() {
    if (lock.current) return;
    if (router.canGoBack()) router.back();
    else router.replace("/new-message");
  }

  async function submit() {
    if (!ready || lock.current) return;
    lock.current = true;
    setSaving(true);
    setError(false);
    Keyboard.dismiss();
    let id: string;
    try {
      id = await createChannel(name, description, color);
    } catch {
      lock.current = false;
      setSaving(false);
      setError(true);
      return;
    }
    router.dismissTo("/chat-list");
    router.push({ pathname: "/channel-feed", params: { id } });
  }

  return (
    <SafeAreaView style={s.page} edges={["top","left","right"]}>
      <StatusBar style="light"/>
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" disabled={saving}
          onPress={back} style={s.back}>
          <Ionicons name="arrow-back" size={26} color="white"/>
        </Pressable>
        <Text style={s.title}>New Channel</Text>
      </View>
      <KeyboardAvoidingView style={s.body} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
          <View style={s.panel}>
            <View style={s.nameRow}>
              <View style={[s.avatar,{backgroundColor:color}]}>
                <Ionicons name={name.trim() ? "megaphone" : "camera-outline"} size={34} color="white"/>
              </View>
              <View style={s.flex}>
                <Text style={s.label}>Channel name</Text>
                <TextInput placeholder="Enter channel name" placeholderTextColor="#8093A0"
                  value={name} onChangeText={setName} maxLength={60} editable={!saving}
                  accessibilityLabel="Channel name" style={s.input} selectionColor="#2998D0" />
              </View>
            </View>
            <View style={s.palette}>
              {colors.map((value,i)=>(
                <Pressable key={value} onPress={()=>setColor(value)} disabled={saving}
                  accessibilityRole="radio" accessibilityState={{checked:value===color}}
                  accessibilityLabel={"Avatar color "+(i+1)} style={s.swatch}>
                  <View style={[s.dot,{backgroundColor:value}]}>
                    {value===color && <Ionicons name="checkmark" size={21} color="white"/>}
                  </View>
                </Pressable>
              ))}
            </View>
            <View style={s.labelRow}>
              <Text style={s.label}>Description</Text>
              <Text style={s.counter}>{description.length}/255</Text>
            </View>
            <TextInput accessibilityLabel="Description" placeholder="What is this channel about?"
              placeholderTextColor="#8093A0" multiline maxLength={255} value={description}
              onChangeText={setDescription} editable={!saving} style={s.description} />
            <Text style={s.hint}>This description will appear in Channel Info.</Text>
          </View>
          {error && <Text accessibilityRole="alert" style={s.error}>Channel not saved. Please try again.</Text>}
          <Pressable accessibilityRole="button" accessibilityLabel="Create Channel"
            accessibilityState={{disabled:!ready}} disabled={!ready} onPress={submit}
            style={({pressed})=>[s.button,!ready && s.disabled,pressed && s.pressed]}>
            {saving ? <ActivityIndicator color="white"/> : <>
              <Text style={s.buttonText}>Create Channel</Text>
              <Ionicons name="arrow-forward" size={21} color="white"/>
            </>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s=StyleSheet.create({
  page:{flex:1,backgroundColor:"#517DA2"},
  header:{flexDirection:"row",alignItems:"center",minHeight:60,paddingHorizontal:8,gap:10},
  back:{width:46,height:46,alignItems:"center",justifyContent:"center"},
  title:{fontSize:20,color:"white",fontWeight:"600"},
  flex:{flex:1},
  body:{flex:1,backgroundColor:"#EFF4F7"},
  content:{alignItems:"center",paddingBottom:46},
  panel:{width:"100%",maxWidth:560,backgroundColor:"white",padding:20},
  nameRow:{flexDirection:"row",gap:16,alignItems:"center"},
  avatar:{width:74,height:74,borderRadius:37,alignItems:"center",justifyContent:"center"},
  label:{fontWeight:"600",fontSize:15,color:"#307EAE"},
  input:{minHeight:48,fontSize:17,borderBottomWidth:1.5,borderBottomColor:"#289CD8",color:"#172735"},
  palette:{flexDirection:"row",justifyContent:"center",marginTop:14,marginBottom:23},
  swatch:{width:44,height:44,alignItems:"center",justifyContent:"center"},
  dot:{width:31,height:31,borderRadius:16,alignItems:"center",justifyContent:"center"},
  labelRow:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  counter:{fontSize:13,color:"#667B8C"},
  description:{textAlignVertical:"top",fontSize:16,lineHeight:23,minHeight:103,maxHeight:195,
    color:"#172735",paddingVertical:10,borderBottomColor:"#C9D6DE",borderBottomWidth:1},
  hint:{fontSize:14,lineHeight:20,color:"#697E8C",marginTop:11},
  button:{width:"90%",maxWidth:520,minHeight:54,alignItems:"center",justifyContent:"center",
    backgroundColor:"#258BCB",borderRadius:12,flexDirection:"row",gap:10,marginTop:22},
  buttonText:{color:"white",fontSize:17,fontWeight:"600"},
  pressed:{opacity:0.8},
  disabled:{opacity:0.5},
  error:{color:"#B6383F",padding:14},
});

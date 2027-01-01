import { useAppearance } from "../context/AppearanceContext";
import React, { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable, KeyboardAvoidingView,
  Platform, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Ionicons from "@expo/vector-icons/Ionicons";
import { contactData } from "../data/contactData";
import { useMessages } from "../context/MessagesContext";
import MessageBubble from "../components/MessageBubble";

export default function PrivateChat() {
  const router = useRouter();
  const { theme: t } = useAppearance();
  const { id, messageId } = useLocalSearchParams<{id: string; messageId?: string}>();
  const contact = contactData.find(c => c.id === id);
  const { messages, send, markRead } = useMessages();
  const thread = messages.filter(m => m.chatId === id);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [target, setTarget] = useState(messageId);
  const scroll = useRef<ScrollView>(null);
  const hasTarget = !!target && thread.some(m => m.id === target);
  useEffect(() => { if (contact) markRead(contact.id); }, [contact, markRead]);

  const back = () => router.canGoBack() ? router.back() : router.replace("/chat-list");
  if (!contact) return <SafeAreaView><Pressable onPress={back}>
    <Text style={{padding:30}}>Contact not found. Go back</Text>
  </Pressable></SafeAreaView>;

  async function submit() {
    if (!draft.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await send(id, draft);
      setDraft("");
      setTarget(undefined);
      requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: true }));
    } catch {
      setError("Message not saved. Tap send to retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={[s.page,{backgroundColor:t.header}]} edges={["top","left","right"]}>
      <StatusBar style="light"/>
      <View style={s.header}>
        <Pressable onPress={back} hitSlop={10} accessibilityLabel="Back">
          <Ionicons name="arrow-back" size={26} color="white" />
        </Pressable>
        <Pressable style={s.profile} accessibilityRole="button"
          onPress={() => router.push({ pathname: "/contact-profile", params: { id } })}>
          <View style={[s.avatar, {backgroundColor: contact.avatarColor}]}>
            <Text style={s.name}>{contact.initials}</Text>
          </View>
          <View style={{flex:1}}>
            <Text numberOfLines={1} style={s.name}>{contact.name}</Text>
            <Text style={s.status}>{contact.status}</Text>
          </View>
        </Pressable>
      </View>
      <KeyboardAvoidingView style={[s.wall,{backgroundColor:t.wall}]} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView ref={scroll} contentContainerStyle={{padding:12}}
          keyboardShouldPersistTaps="handled"
          onLayout={() => { if (!hasTarget) scroll.current?.scrollToEnd({animated:false}); }}
          onContentSizeChange={() => { if (!hasTarget) scroll.current?.scrollToEnd({animated:false}); }}>
          {thread.map(m => (
            <View key={m.id} onLayout={event => {
              if (m.id !== target) return;
              const y = event.nativeEvent.layout.y;
              requestAnimationFrame(() => scroll.current?.scrollTo({ y:Math.max(0,y-54), animated:false }));
            }}>
              <MessageBubble message={m} highlighted={m.id === target}/>
            </View>
          ))}
        </ScrollView>
        {!!error && <Text style={s.error}>{error}</Text>}
        <SafeAreaView style={[s.bar,{backgroundColor:t.panel}]} edges={["bottom"]}>
          <TextInput value={draft} onChangeText={setDraft} multiline editable={!busy}
            placeholder="Message" placeholderTextColor={t.hint} selectionColor={t.highlight} style={[s.input,{color:t.ink,fontSize:t.size}]}
            accessibilityLabel="Message" />
          <Pressable accessibilityRole="button" accessibilityLabel="Send"
            disabled={!draft.trim() || busy} onPress={submit} style={s.send}>
            {busy ? <ActivityIndicator color="#299AD8"/> :
              <Ionicons name="send" size={26} color={draft.trim() ? t.highlight : t.hint}/>}
          </Pressable>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: {flex:1, backgroundColor:"#517DA2"},
  header: {flexDirection:"row",alignItems:"center",paddingHorizontal:15,gap:16,minHeight:62},
  profile: {flex:1,flexDirection:"row",gap:12,alignItems:"center",paddingVertical:8},
  avatar: {width:43,height:43,borderRadius:22,alignItems:"center",justifyContent:"center"},
  name: {color:"white",fontSize:17,fontWeight:"600"},
  status: {color:"#D8EAF6",fontSize:13,marginTop:2},
  wall: {flex:1,backgroundColor:"#CDDFD1"},
  bar: {flexDirection:"row",backgroundColor:"white",alignItems:"flex-end",paddingLeft:16},
  input: {flex:1,fontSize:17,minHeight:54,maxHeight:135,paddingVertical:14,color:"#17242B"},
  send: {height:54,width:55,justifyContent:"center",alignItems:"center"},
  error: {color:"#AD3028",backgroundColor:"white",padding:9},
});

import { useAppearance } from "../context/AppearanceContext";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import MessageBubble from "../components/MessageBubble";
import { useMessages } from "../context/MessagesContext";
import { groupMembers, messageDay } from "../data/groupData";

export default function GroupChatScreen() {
  const { id = "", messageId } = useLocalSearchParams<{id?: string; messageId?: string}>();
  return <Thread key={id + ":" + (messageId ?? "")} id={id} messageId={messageId} />;
}

function Thread({ id, messageId }: {id: string; messageId?: string}) {
  const router = useRouter();
  const { theme: t } = useAppearance();
  const { chats, messages, send, markRead } = useMessages();
  const group = chats.find(c => c.id === id && c.type === "group");
  const members = groupMembers(id, group?.localGroup?.memberIds);
  const thread = messages.filter(m => m.chatId === id);
  const list = useRef<ScrollView>(null);
  const lock = useRef(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [target, setTarget] = useState(messageId);
  const searching = !!target && thread.some(m => m.id === target);
  const back = () => router.canGoBack() ? router.back() : router.replace("/chat-list");

  useEffect(() => {
    if (group) markRead(id);
  }, [id, group?.id, markRead]);

  async function submit() {
    const text = draft.trim();
    if (!group || !text || lock.current) return;
    lock.current = true;
    setSaving(true);
    setError("");
    try {
      await send(id, text);
      setDraft("");
      setTarget(undefined);
      requestAnimationFrame(() => list.current?.scrollToEnd({ animated: true }));
    } catch {
      setError("Couldn't save your message. Tap send to retry.");
    } finally {
      setSaving(false);
      lock.current = false;
    }
  }

  function showLatest() {
    if (!searching) list.current?.scrollToEnd({ animated: false });
  }

  if (!group) return (
    <SafeAreaView style={s.center}>
      <Text>Group unavailable</Text>
      <Pressable onPress={back}><Text style={s.link}>Go Back</Text></Pressable>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={[s.page,{backgroundColor:t.header}]} edges={["top","left","right"]}>
      <StatusBar style="light" />
      <View style={s.header}>
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10}>
          <Ionicons name="arrow-back" size={26} color="white"/>
        </Pressable>
        <Pressable style={s.profile} accessibilityRole="button" accessibilityLabel="Group information"
          onPress={() => router.push({ pathname: "/group-info", params: { id } })}>
          <View style={[s.groupAvatar, { backgroundColor: group.avatarColor }]}>
            <Ionicons name="people" size={24} color="white"/>
          </View>
          <View style={s.flex}>
            <Text style={s.title} numberOfLines={1}>{group.name}</Text>
            <Text style={s.subtitle}>{members.length + 1} members</Text>
          </View>
          {group.isMuted && <Ionicons name="volume-mute" size={18} color="#DCEBF7"/>}
        </Pressable>
      </View>
      <KeyboardAvoidingView style={[s.wall,{backgroundColor:t.wall}]} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView ref={list} contentContainerStyle={s.history} keyboardShouldPersistTaps="handled"
          onContentSizeChange={showLatest} onLayout={showLatest}>
          {thread.map((message,i) => {
            const day = messageDay(message);
            const startsDay = i === 0 || day !== messageDay(thread[i-1]);
            const person = members.find(m => m.name.split(" ")[0] === message.senderName);
            const showTime = message.time === "Yesterday" ? "4:45 PM" : message.time;
            const bubble = <MessageBubble message={{...message, time:showTime}}
              highlighted={target === message.id} />;
            return (
              <View key={message.id} onLayout={event => {
                if (message.id !== target) return;
                const y = event.nativeEvent.layout.y;
                requestAnimationFrame(() => list.current?.scrollTo({ y:Math.max(0,y-32), animated:false }));
              }}>
                {startsDay && <View style={s.day}><Text style={s.dayText}>{day}</Text></View>}
                {message.isMine ? bubble : (
                  <View style={s.received}>
                    <View style={[s.avatar,{backgroundColor:person?.avatarColor ?? "#678DA8"}]}>
                      <Text style={s.initials}>{person?.initials ?? message.senderName?.[0] ?? "?"}</Text>
                    </View>
                    <View style={s.flex}>{bubble}</View>
                  </View>
                )}
              </View>
            );
          })}
          {thread.length === 0 && <Text style={[s.empty,{color:t.hint}]}>Start the conversation</Text>}
        </ScrollView>
        {!!error && <Text style={s.error}>{error}</Text>}
        <SafeAreaView edges={["bottom"]} style={[s.composer,{backgroundColor:t.panel}]}>
          <TextInput accessibilityLabel="Group message" multiline value={draft}
            onChangeText={setDraft} editable={!saving} style={[s.input,{color:t.ink,fontSize:t.size}]}
            placeholder="Message" placeholderTextColor={t.hint} selectionColor={t.highlight} />
          <Pressable accessibilityRole="button" accessibilityLabel="Send message" style={s.send}
            disabled={saving || !draft.trim()} onPress={submit}>
            {saving ? <ActivityIndicator color="#299AD8"/> :
              <Ionicons name="send" size={25} color={draft.trim() ? t.highlight : t.hint}/>}
          </Pressable>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex:{flex:1},
  center:{flex:1,justifyContent:"center",alignItems:"center",backgroundColor:"white"},
  link:{padding:16,color:"#277EAE"},
  page:{flex:1,backgroundColor:"#517DA2"},
  header:{flexDirection:"row",alignItems:"center",paddingHorizontal:15,gap:14,minHeight:62},
  profile:{flex:1,flexDirection:"row",gap:11,alignItems:"center",paddingVertical:9},
  groupAvatar:{width:44,height:44,borderRadius:22,alignItems:"center",justifyContent:"center"},
  title:{fontSize:18,fontWeight:"600",color:"#FFFFFF"},
  subtitle:{fontSize:13,color:"#E0F0FF",marginTop:2},
  wall:{flex:1,backgroundColor:"#CDDFD1"},
  history:{paddingHorizontal:10,paddingBottom:14,paddingTop:4},
  day:{alignSelf:"center",borderRadius:18,paddingHorizontal:13,paddingVertical:5,marginVertical:10,backgroundColor:"#668879"},
  dayText:{color:"white",fontWeight:"500",fontSize:13},
  received:{flexDirection:"row",alignItems:"flex-end",gap:7},
  avatar:{width:35,height:35,borderRadius:18,alignItems:"center",justifyContent:"center",marginBottom:3},
  initials:{fontSize:13,fontWeight:"700",color:"white"},
  empty:{alignSelf:"center",margin:24,color:"#395947"},
  error:{color:"#AD3028",backgroundColor:"white",padding:9},
  composer:{flexDirection:"row",backgroundColor:"white",alignItems:"flex-end",paddingLeft:17},
  input:{flex:1,fontSize:17,minHeight:54,maxHeight:135,paddingVertical:14,color:"#17242B"},
  send:{minHeight:54,width:55,alignItems:"center",justifyContent:"center"},
});

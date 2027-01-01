import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMessages } from "../context/MessagesContext";
import { useSession } from "../context/SessionContext";
import { channelInfo, channelPosts, reactions, type Reaction } from "../data/channelData";
import { getSharedMedia } from "../data/sharedMedia";

type Votes = Record<string, Reaction>;

export default function ChannelFeedScreen() {
  const { id = "", messageId } = useLocalSearchParams<{id?: string; messageId?: string}>();
  const { phoneNumber } = useSession();
  const storageKey = "@omar_reactions_v1:" + phoneNumber + ":" + id;
  return <Feed key={storageKey + ":" + (messageId ?? "")} id={id} target={messageId} storageKey={storageKey}/>;
}

function Feed({id, target, storageKey}: {id:string; target?:string; storageKey:string}) {
  const router = useRouter();
  const { chats, messages, markRead } = useMessages();
  const channel = chats.find(c => c.type === "channel" && c.id === id);
  const posts = channelPosts(id, messages);
  const info = channelInfo(id);
  const photo = getSharedMedia(id, chats).photos[0];
  const scroll = useRef<ScrollView>(null);
  const locked = useRef(false);
  const [votes, setVotes] = useState<Votes>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<"load" | "save" | null>(null);
  const back = () => router.canGoBack() ? router.back() : router.replace("/chat-list");

  useEffect(() => {
    if (channel) markRead(id);
  }, [channel?.id, id, markRead]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    AsyncStorage.getItem(storageKey).then(raw => {
      if (!active) return;
      const restored: Votes = raw === null ? {} : JSON.parse(raw);
      if (!restored || typeof restored !== "object" || Array.isArray(restored) ||
        Object.values(restored).some(r => !reactions.includes(r))) throw Error("Invalid reactions");
      setVotes(restored);
    }).catch(() => { if (active) setError("load"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [storageKey, attempt]);

  async function reactTo(postId: string, reaction: Reaction) {
    if (locked.current || loading || error === "load") return;
    const next = { ...votes };
    if (votes[postId] === reaction) delete next[postId];
    else next[postId] = reaction;
    locked.current = true;
    setSaving(true);
    setError(null);
    setVotes(next);
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setVotes(votes);
      setError("save");
    } finally {
      setSaving(false);
      locked.current = false;
    }
  }

  if (!channel) return (
    <SafeAreaView style={s.missing}>
      <Text>Channel unavailable</Text>
      <Pressable onPress={back}><Text style={s.notice}>Go Back</Text></Pressable>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={s.page} edges={["top","left","right"]}>
      <StatusBar style="light" />
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={back} hitSlop={10}>
          <Ionicons name="arrow-back" size={26} color="white"/>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Channel information"
          style={s.identity} onPress={() => router.push({pathname:"/channel-info", params:{id}})}>
          <View style={[s.avatar,{backgroundColor:channel.avatarColor}]}>
            <Ionicons name="megaphone" size={23} color="white"/>
          </View>
          <View style={s.flex}>
            <Text numberOfLines={1} style={s.title}>{channel.name}</Text>
            <Text style={s.subtitle}>{info.subscribers}</Text>
          </View>
          {channel.isMuted && <Ionicons name="volume-mute" size={18} color="#DEEFF8"/>}
        </Pressable>
      </View>

      <SafeAreaView style={s.wall} edges={["bottom"]}>
        {error === "load" && <Pressable onPress={() => setAttempt(n => n+1)}>
          <Text style={s.notice}>Could not load reactions. Tap to retry.</Text>
        </Pressable>}
        {error === "save" && <Text style={s.notice}>Reaction not saved. Tap the emoji to retry.</Text>}
        <ScrollView ref={scroll} contentContainerStyle={s.list}>
          {posts.map(post => (
            <View key={post.id} style={[s.card, target === post.id && s.highlight]}
              onLayout={event => {
                if (post.id !== target) return;
                const y = event.nativeEvent.layout.y;
                requestAnimationFrame(() => scroll.current?.scrollTo({y:Math.max(0,y-8),animated:false}));
              }}>
              <Text style={s.author}>{channel.name}</Text>
              {post.hasImage && photo && (
                <Pressable style={s.photoFrame} accessibilityRole="imagebutton" accessibilityLabel="Open post image"
                  onPress={() => router.push({pathname:"/media-viewer",params:{id,photoId:photo.id}})}>
                  <Image source={photo.image} resizeMode="contain" style={s.photo}/>
                </Pressable>
              )}
              <Text selectable style={s.headline}>{post.text}</Text>
              {!!post.detail && <Text selectable style={s.copy}>{post.detail}</Text>}
              <View style={s.meta}>
                <Ionicons name="eye-outline" color="#738392" size={16}/>
                <Text style={s.metaText}>{post.views}</Text>
                <Text style={s.metaText}> ·  {post.time}</Text>
              </View>
              {loading ? <ActivityIndicator color="#3489C0"/> : (
                <View style={s.reactions}>
                  {reactions.map((emoji,i) => {
                    const selected = votes[post.id] === emoji;
                    const count = post.counts[i] + Number(selected);
                    return (
                      <Pressable key={emoji} accessibilityRole="button"
                        accessibilityLabel={emoji+" "+count} accessibilityState={{selected}}
                        disabled={saving || error==="load"} onPress={() => reactTo(post.id,emoji)}
                        style={({pressed})=>[s.pill,selected && s.chosen,pressed && s.pressed]}>
                        <Text style={s.emoji}>{emoji}</Text>
                        <Text style={[s.count,selected && s.white]}>{count}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          ))}
          {posts.length===0 && <Text style={s.notice}>No posts yet</Text>}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#517DA2"},
  flex:{flex:1},
  missing:{flex:1,justifyContent:"center",alignItems:"center"},
  header:{flexDirection:"row",alignItems:"center",paddingHorizontal:16,minHeight:62,gap:14},
  identity:{flex:1,flexDirection:"row",alignItems:"center",paddingVertical:9,gap:12},
  avatar:{width:44,height:44,borderRadius:22,alignItems:"center",justifyContent:"center"},
  title:{color:"white",fontWeight:"600",fontSize:18},
  subtitle:{color:"#E0F0FB",fontSize:13,marginTop:3},
  wall:{flex:1,backgroundColor:"#CDDFD1"},
  list:{padding:12,paddingBottom:26,gap:12,alignItems:"center"},
  card:{width:"100%",maxWidth:550,padding:13,gap:9,backgroundColor:"white",borderRadius:17,
    borderBottomLeftRadius:5,elevation:1,borderWidth:2,borderColor:"transparent"},
  highlight:{borderColor:"#E3AE44",backgroundColor:"#FFFBEA"},
  author:{fontWeight:"700",fontSize:15,color:"#277EAE"},
  photoFrame:{
    width:"100%", maxWidth:300, aspectRatio:4/3, alignSelf:"center",
    overflow:"hidden", borderRadius:10, backgroundColor:"#EDF3F6",
  },
  photo:{position:"absolute",left:0,top:0,width:"100%",height:"100%"},
  headline:{color:"#1B2C39",fontSize:17,fontWeight:"600",lineHeight:23},
  copy:{fontSize:16,lineHeight:23,color:"#30424E"},
  meta:{flexDirection:"row",alignItems:"center",justifyContent:"flex-end",gap:4},
  metaText:{color:"#617584",fontSize:12},
  reactions:{flexDirection:"row",gap:7,flexWrap:"wrap"},
  pill:{flexDirection:"row",alignItems:"center",gap:5,minHeight:38,paddingHorizontal:11,
    backgroundColor:"#E9F3FA",borderRadius:22},
  emoji:{fontSize:17},
  count:{fontSize:14,fontWeight:"600",color:"#276F9C"},
  chosen:{backgroundColor:"#3184BD"},
  pressed:{opacity:0.68},
  white:{color:"white"},
  notice:{backgroundColor:"white",color:"#315F81",padding:14,textAlign:"center"},
});

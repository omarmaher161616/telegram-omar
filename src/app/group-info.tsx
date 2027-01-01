import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useMessages } from "../context/MessagesContext";
import { groupData, groupMembers } from "../data/groupData";
import { getSharedMedia } from "../data/sharedMedia";

export default function GroupInfoScreen() {
  const router = useRouter();
  const { id = "" } = useLocalSearchParams<{ id?: string }>();
  const { chats } = useMessages();
  const group = chats.find(chat => chat.id === id && chat.type === "group");
  const details = group?.localGroup ?? groupData[id];

  function back() {
    if (router.canGoBack()) router.back();
    else if (group) router.replace({ pathname: "/group-chat", params: { id } });
    else router.replace("/chat-list");
  }

  if (!group || !details) {
    return (
      <SafeAreaView style={s.missing}>
        <Text style={s.name}>Group unavailable</Text>
        <Pressable accessibilityRole="button" onPress={back}>
          <Text style={s.section}>Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // The signed-in user is separate from the contact list.
  const members = groupMembers(id, details.memberIds);
  const count = members.length + 1;
  const media = getSharedMedia(id, chats);
  const openGallery = () => router.push({ pathname: "/shared-media", params: { id } });

  return (
    <SafeAreaView style={s.page} edges={["top", "left", "right"]}>
      <StatusBar style="light" />
      <View style={s.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to group chat"
          onPress={back} style={s.back}>
          <Ionicons name="arrow-back" size={26} color="white" />
        </Pressable>
        <Text style={s.heading}>Group Info</Text>
      </View>

      <SafeAreaView style={s.body} edges={["bottom"]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
          <View style={s.hero}>
            <View style={[s.logo, { backgroundColor: group.avatarColor }]}>
              <Ionicons name="people" size={52} color="white" />
            </View>
            <Text style={s.title}>{group.name}</Text>
            <Text style={s.subtitle}>{count} members</Text>
          </View>

          <View style={s.panel}>
            <Text style={s.section}>Description</Text>
            <Text selectable style={s.description}>{details.description}</Text>
          </View>

          <Pressable onPress={openGallery} accessibilityRole="button"
            accessibilityLabel="Shared Media"
            style={({ pressed }) => [s.panel, s.media, pressed && s.pressed]}>
            <View style={s.row}>
              <Ionicons name="images-outline" size={24} color="#398CC2" />
              <View style={s.flex}>
                <Text style={s.name}>Shared Media</Text>
                <Text style={s.status}>
                  {media.photos.length} photos · {media.files.length} files · {media.links.length} links
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#8A9BA8" />
            </View>
            <View style={s.strip}>
              {media.photos.slice(0, 4).map(photo => (
                <Image key={photo.id} source={photo.image} style={s.thumb} resizeMode="cover" />
              ))}
            </View>
          </Pressable>

          <View style={s.panel}>
            <Text style={s.section}>Members ({count})</Text>
            <View style={s.member}>
              <View style={[s.avatar, { backgroundColor: "#F1A34B" }]}>
                <Text style={s.initials}>OH</Text>
              </View>
              <View style={s.flex}>
                <Text style={s.name}>Omar Al-Hatto</Text>
                <Text style={[s.status, s.online]}>You</Text>
              </View>
              <Text style={s.badge}>Admin</Text>
            </View>

            {members.map(member => (
              <Pressable key={member.id} accessibilityRole="button"
                accessibilityLabel={"Message " + member.name}
                onPress={() => router.push({ pathname: "/private-chat", params: { id: member.id } })}
                style={({ pressed }) => [s.member, pressed && s.pressed]}>
                <View style={[s.avatar, { backgroundColor: member.avatarColor }]}>
                  <Text style={s.initials}>{member.initials}</Text>
                  {member.isOnline && <View style={s.dot} />}
                </View>
                <View style={s.flex}>
                  <Text style={s.name}>{member.name}</Text>
                  <Text style={[s.status, member.isOnline && s.online]}>{member.status}</Text>
                </View>
                <Ionicons name="chatbubble-outline" size={20} color="#6A8CA6" />
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#517DA2" },
  body: { flex: 1, backgroundColor: "#EDF2F6" },
  scroll: { paddingBottom: 20 },
  flex: { flex: 1 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center" },
  bar: { flexDirection: "row", alignItems: "center", minHeight: 56, paddingHorizontal: 8, gap: 14 },
  back: { width: 46, height: 46, alignItems: "center", justifyContent: "center" },
  heading: { fontSize: 20, fontWeight: "600", color: "white" },
  hero: { backgroundColor: "#517DA2", alignItems: "center", paddingHorizontal: 20, paddingBottom: 24, paddingTop: 6 },
  logo: { width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: "#FFFFFF55",
    alignItems: "center", justifyContent: "center" },
  title: { color: "white", fontSize: 24, fontWeight: "600", marginTop: 13, textAlign: "center" },
  subtitle: { color: "#E3F2FF", fontSize: 15, marginTop: 5 },
  panel: { backgroundColor: "white", marginBottom: 9 },
  section: { color: "#307DAE", fontSize: 16, fontWeight: "600", paddingHorizontal: 18, paddingTop: 15, paddingBottom: 7 },
  description: { paddingHorizontal: 18, paddingBottom: 17, fontSize: 16, lineHeight: 23, color: "#233542" },
  media: { padding: 16, gap: 13 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  strip: { flexDirection: "row", gap: 4, maxWidth: 480, width: "100%", alignSelf: "center" },
  thumb: { flex: 1, aspectRatio: 1.22, borderRadius: 6 },
  member: { flexDirection: "row", gap: 13, alignItems: "center", paddingHorizontal: 17, paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#E2EBF0" },
  avatar: { width: 47, height: 47, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  initials: { color: "white", fontSize: 17, fontWeight: "600" },
  dot: { position: "absolute", right: 0, bottom: 0, width: 13, height: 13, borderRadius: 7, borderWidth: 2,
    borderColor: "white", backgroundColor: "#43BF70" },
  name: { color: "#1F303E", fontSize: 17, fontWeight: "600" },
  status: { color: "#697F8D", fontSize: 14, marginTop: 3 },
  online: { color: "#2187C4" },
  badge: { color: "#2579A9", backgroundColor: "#E5F4FF", borderRadius: 12, paddingVertical: 4,
    paddingHorizontal: 10, fontSize: 13, fontWeight: "600", overflow: "hidden" },
  pressed: { backgroundColor: "#EAF4FB" },
});

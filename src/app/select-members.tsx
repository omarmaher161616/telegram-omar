import React, { useRef, useState } from "react";
import {
  FlatList, Keyboard, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { contactData, type Contact } from "../data/contactData";

export default function SelectMembersScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Contact[]>([]);
  const strip = useRef<ScrollView>(null);
  const count = selected.length;
  const term = query.trim().toLowerCase();
  const results = contactData.filter(person =>
    person.name.toLowerCase().includes(term) ||
    person.username.toLowerCase().includes(term)
  );

  // Search only changes the visible rows. The selection stays independent.
  function toggle(person: Contact) {
    setSelected(previous => previous.some(p => p.id === person.id)
      ? previous.filter(p => p.id !== person.id)
      : [...previous, person]);
  }

  function back() {
    Keyboard.dismiss();
    if (router.canGoBack()) router.back();
    else router.replace("/new-message");
  }

  function next() {
    if (!count) return;
    Keyboard.dismiss();
    router.push({
      pathname: "/group-details",
      params: { memberIds: selected.map(person => person.id).join(",") },
    });
  }

  return (
    <SafeAreaView style={s.page} edges={["top", "left", "right"]}>
      <StatusBar style="light" />
      <View style={s.header}>
        <Pressable style={s.icon} onPress={back} accessibilityLabel="Back" accessibilityRole="button">
          <Ionicons name="arrow-back" size={26} color="white" />
        </Pressable>
        <View style={s.flex}>
          <Text style={s.title}>New Group</Text>
          <Text style={s.subtitle} accessibilityLiveRegion="polite">
            {count ? count + " of " + contactData.length + " selected" : "Select members"}
          </Text>
        </View>
        <Pressable onPress={next} disabled={!count} accessibilityRole="button"
          accessibilityLabel="Next" accessibilityState={{disabled: !count}}
          style={({pressed}) => [s.next, !count && s.disabled, pressed && s.dim]}>
          <Text style={s.nextLabel}>Next</Text>
          <Ionicons name="arrow-forward" size={19} color="white" />
        </Pressable>
      </View>

      <KeyboardAvoidingView style={s.body} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {count > 0 && (
          <View style={s.selectedRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}
              ref={strip} keyboardShouldPersistTaps="handled" contentContainerStyle={s.chips}
              onContentSizeChange={() => strip.current?.scrollToEnd({ animated: true })}>
              {selected.map(person => (
                <Pressable key={person.id} accessibilityRole="button"
                  accessibilityLabel={"Remove " + person.name} hitSlop={3}
                  style={s.chip} onPress={() => toggle(person)}>
                  <View style={[s.mini, { backgroundColor: person.avatarColor }]}>
                    <Text style={s.small}>{person.initials}</Text>
                  </View>
                  <Text style={s.chipText}>{person.name.split(" ")[0]}</Text>
                  <Ionicons name="close" color="#487696" size={17} />
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => setSelected([])} accessibilityRole="button"
              accessibilityLabel="Clear selection" style={s.clear}>
              <Text style={s.link}>Clear</Text>
            </Pressable>
          </View>
        )}

        <View style={s.search}>
          <Ionicons name="search-outline" color="#758B99" size={22} />
          <TextInput value={query} onChangeText={setQuery} style={s.input}
            placeholder="Search by name or username" placeholderTextColor="#718595"
            autoCorrect={false} autoCapitalize="none" returnKeyType="search"
            accessibilityLabel="Search contacts" />
          {!!query && (
            <Pressable onPress={() => setQuery("")} accessibilityRole="button"
              accessibilityLabel="Clear search" hitSlop={10}>
              <Ionicons name="close-circle" size={21} color="#839BAA" />
            </Pressable>
          )}
        </View>

        <Text style={s.section}>{term ? "Search results" : "Contacts"} · {results.length}</Text>
        <SafeAreaView edges={["bottom"]} style={s.flex}>
          <FlatList data={results} extraData={selected} keyExtractor={person => person.id}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={s.empty}>
                <Ionicons name="people-outline" size={48} color="#86A7BD" />
                <Text style={s.name}>No contacts found</Text>
                <Pressable onPress={() => setQuery("")} accessibilityRole="button" style={s.clear}>
                  <Text style={s.link}>Show all contacts</Text>
                </Pressable>
              </View>
            }
            renderItem={({ item }) => {
              const checked = selected.some(person => person.id === item.id);
              return (
                <Pressable onPress={() => toggle(item)} accessibilityRole="checkbox"
                  accessibilityLabel={item.name} accessibilityState={{ checked }}
                  style={({ pressed }) => [s.row, checked && s.selected, pressed && s.dim]}>
                  <View style={[s.avatar, { backgroundColor: item.avatarColor }]}>
                    <Text style={s.initials}>{item.initials}</Text>
                  </View>
                  <View style={s.flex}>
                    <Text numberOfLines={1} style={s.name}>{item.name}</Text>
                    <Text numberOfLines={1} style={[s.status, item.isOnline && s.online]}>
                      {term.startsWith("@") ? item.username : item.status}
                    </Text>
                  </View>
                  <Ionicons name={checked ? "checkmark-circle" : "ellipse-outline"}
                    size={26} color={checked ? "#259BD9" : "#BCCBD5"} />
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#517DA2" },
  flex: { flex: 1 },
  body: { flex: 1, backgroundColor: "white" },
  header: { flexDirection: "row", alignItems: "center", minHeight: 62, paddingHorizontal: 8, gap: 10 },
  icon: { width: 44, height: 44, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 20, fontWeight: "600", color: "white" },
  subtitle: { fontSize: 13, color: "#DEEFFC", marginTop: 2 },
  next: { minHeight: 44, paddingHorizontal: 9, flexDirection: "row", alignItems: "center", gap: 6 },
  nextLabel: { color: "white", fontWeight: "600", fontSize: 16 },
  disabled: { opacity: 0.43 },
  dim: { opacity: 0.68 },
  selectedRow: { flexDirection: "row", alignItems: "center", paddingTop: 7 },
  chips: { paddingLeft: 14, paddingVertical: 6, gap: 7 },
  chip: { flexDirection: "row", alignItems: "center", borderRadius: 20, backgroundColor: "#E7F2FA", gap: 6, paddingRight: 9 },
  chipText: { fontSize: 14, color: "#264C68", fontWeight: "500" },
  mini: { width: 35, height: 35, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  small: { color: "white", fontSize: 13, fontWeight: "600" },
  clear: { padding: 13 },
  link: { color: "#237EBA", fontWeight: "600", fontSize: 15 },
  search: { flexDirection: "row", gap: 10, alignItems: "center", paddingHorizontal: 14,
    marginHorizontal: 14, marginVertical: 12, backgroundColor: "#EFF4F7", borderRadius: 24 },
  input: { flex: 1, minHeight: 46, fontSize: 16, color: "#1D303F" },
  section: { paddingHorizontal: 17, paddingVertical: 10, backgroundColor: "#F2F6F9", color: "#337DAA", fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12,
    gap: 13, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#DFE8EF" },
  selected: { backgroundColor: "#EDF8FF" },
  avatar: { width: 49, height: 49, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  initials: { color: "white", fontSize: 18, fontWeight: "600" },
  name: { fontSize: 17, fontWeight: "600", color: "#20313E" },
  status: { color: "#70818D", fontSize: 14, marginTop: 4 },
  online: { color: "#258AC4" },
  empty: { alignItems: "center", paddingTop: 55, gap: 10 },
});

import Ionicons from "@expo/vector-icons/Ionicons";

import { useRouter } from "expo-router";

import { StatusBar } from "expo-status-bar";

import {
  useMemo,
  useState,
} from "react";

import {
  Keyboard,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  Contact,
  contactData,
} from "../data/contactData";

export default function ContactsScreen() {
  const router = useRouter();

  const [searchVisible, setSearchVisible] =
    useState(false);

  const [searchText, setSearchText] =
    useState("");

  // Search contacts
  const filteredContacts = useMemo(() => {
    const query = searchText
      .trim()
      .toLowerCase();

    return contactData.filter(
      (contact) =>
        contact.name
          .toLowerCase()
          .includes(query) ||
        contact.username
          .toLowerCase()
          .includes(query)
    );
  }, [searchText]);

  // Group contacts alphabetically
  const sections = useMemo(() => {
    const groups: Record<string, Contact[]> = {};

    filteredContacts.forEach((contact) => {
      const letter = contact.name
        .charAt(0)
        .toUpperCase();

      if (!groups[letter]) {
        groups[letter] = [];
      }

      groups[letter].push(contact);
    });

    return Object.keys(groups)
      .sort()
      .map((letter) => ({
        title: letter,
        data: groups[letter],
      }));
  }, [filteredContacts]);

  // Return to chat list
  const handleBack = () => {
    Keyboard.dismiss();

    if (searchVisible) {
      setSearchVisible(false);
      setSearchText("");

      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/chat-list");
    }
  };

  // Open private conversation
  const openContact = (contact: Contact) => {
    Keyboard.dismiss();

    router.push({
      pathname: "/private-chat",

      params: {
        id: contact.id,
      },
    });
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top"]}
    >
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>

        <Pressable
          onPress={handleBack}
          style={styles.headerButton}
          hitSlop={8}
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#FFFFFF"
          />
        </Pressable>

        {searchVisible ? (
          <>
            <TextInput
              style={styles.searchInput}
              placeholder="Search contacts"
              placeholderTextColor="#D5E5F0"
              value={searchText}
              onChangeText={setSearchText}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              selectionColor="#FFFFFF"
            />

            <Pressable
              onPress={() => {
                if (searchText) {
                  setSearchText("");
                } else {
                  setSearchVisible(false);
                }
              }}
              style={styles.headerButton}
            >
              <Ionicons
                name="close"
                size={25}
                color="#FFFFFF"
              />
            </Pressable>
          </>
        ) : (
          <>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>
                Contacts
              </Text>

              <Text style={styles.subtitle}>
                {contactData.length} contacts
              </Text>
            </View>

            <Pressable
              onPress={() => setSearchVisible(true)}
              style={styles.headerButton}
              hitSlop={8}
            >
              <Ionicons
                name="search"
                size={25}
                color="#FFFFFF"
              />
            </Pressable>
          </>
        )}
      </View>

      {/* Contacts List */}
      <SectionList
        style={styles.list}
        sections={sections}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}

        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLetter}>
              {section.title}
            </Text>
          </View>
        )}

        renderItem={({ item }) => (
          <Pressable
            onPress={() => openContact(item)}
            style={({ pressed }) => [
              styles.contactRow,
              pressed && styles.pressedRow,
            ]}
          >

            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor:
                      item.avatarColor,
                  },
                ]}
              >
                <Text style={styles.initials}>
                  {item.initials}
                </Text>
              </View>

              {item.isOnline && (
                <View style={styles.onlineDot} />
              )}
            </View>

            {/* Contact information */}
            <View style={styles.contactDetails}>
              <Text
                style={styles.contactName}
                numberOfLines={1}
              >
                {item.name}
              </Text>

              <Text
                style={[
                  styles.status,
                  item.isOnline &&
                    styles.onlineStatus,
                ]}
                numberOfLines={1}
              >
                {item.status}
              </Text>
            </View>

          </Pressable>
        )}

        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="people-outline"
                size={55}
                color="#83B5D8"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No contacts found
            </Text>

            <Text style={styles.emptyText}>
              Try searching for another name.
            </Text>

            <Pressable
              onPress={() => setSearchText("")}
              style={styles.clearSearchButton}
            >
              <Text style={styles.clearSearchText}>
                Clear Search
              </Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#517DA2",
  },

  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    backgroundColor: "#517DA2",
    elevation: 4,
    zIndex: 2,
  },

  headerButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  titleContainer: {
    flex: 1,
    marginLeft: 12,
  },

  title: {
    fontSize: 20,
    color: "#FFFFFF",
    fontWeight: "600",
  },

  subtitle: {
    fontSize: 13,
    color: "#D5E6F3",
    marginTop: 2,
  },

  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 18,
    paddingHorizontal: 12,
    height: 48,
  },

  list: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  listContent: {
    paddingBottom: 45,
  },

  sectionHeader: {
    backgroundColor: "#F0F4F7",
    paddingHorizontal: 20,
    paddingVertical: 7,
  },

  sectionLetter: {
    color: "#4C8BB5",
    fontWeight: "600",
    fontSize: 15,
  },

  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingLeft: 16,
    minHeight: 75,
  },

  pressedRow: {
    backgroundColor: "#EDF5FA",
  },

  avatarContainer: {
    position: "relative",
    marginRight: 14,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },

  initials: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
  },

  onlineDot: {
    position: "absolute",
    bottom: 0,
    right: 1,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#4ACB77",
    borderColor: "#FFFFFF",
    borderWidth: 2,
  },

  contactDetails: {
    flex: 1,
    minHeight: 75,
    justifyContent: "center",
    paddingRight: 18,
    borderBottomWidth: 0.6,
    borderBottomColor: "#E7EBEF",
  },

  contactName: {
    fontSize: 17,
    fontWeight: "600",
    color: "#222D35",
    marginBottom: 5,
  },

  status: {
    fontSize: 14,
    color: "#89959F",
  },

  onlineStatus: {
    color: "#2AABEE",
  },

  emptyContainer: {
    alignItems: "center",
    paddingTop: 100,
    paddingHorizontal: 30,
  },

  emptyIcon: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: "#EDF7FD",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 21,
    fontWeight: "600",
    color: "#263743",
  },

  emptyText: {
    fontSize: 15,
    color: "#89949E",
    marginTop: 10,
    textAlign: "center",
  },

  clearSearchButton: {
    marginTop: 22,
    backgroundColor: "#EAF6FD",
    borderRadius: 22,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },

  clearSearchText: {
    color: "#2AABEE",
    fontWeight: "600",
    fontSize: 15,
  },
});
import Ionicons from "@expo/vector-icons/Ionicons";

import { useRouter } from "expo-router";

import { StatusBar } from "expo-status-bar";

import React, {
  useMemo,
  useState,
} from "react";

import {
  FlatList,
  Keyboard,
  Pressable,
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

interface ActionItemProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  onPress: () => void;
}

// Reusable action button
function ActionItem({
  icon,
  title,
  onPress,
}: ActionItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionItem,
        pressed && styles.pressedItem,
      ]}
    >
      <View style={styles.actionIcon}>
        <Ionicons
          name={icon}
          size={27}
          color="#71838F"
        />
      </View>

      <View style={styles.actionContent}>
        <Text style={styles.actionTitle}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

export default function NewMessageScreen() {
  const router = useRouter();

  const [searchMode, setSearchMode] =
    useState(false);

  const [searchText, setSearchText] =
    useState("");

  // Filter local contacts
  const filteredContacts = useMemo(() => {
    const query = searchText
      .trim()
      .toLowerCase();

    if (!query) {
      return contactData;
    }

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

  // Handle back navigation
  const handleBack = () => {
    Keyboard.dismiss();

    if (searchMode) {
      setSearchMode(false);
      setSearchText("");

      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/chat-list");
    }
  };

  // Open new group
  const createGroup = () => {
    Keyboard.dismiss();

    router.push("/select-members");
  };

  // Open new channel
  const createChannel = () => {
    Keyboard.dismiss();

    router.push("/create-channel");
  };

  // Open private conversation
  const startConversation = (
    contact: Contact
  ) => {
    Keyboard.dismiss();

    router.push({
      pathname: "/private-chat",

      params: {
        id: contact.id,
      },
    });
  };

  // Clear search
  const clearSearch = () => {
    if (searchText.length > 0) {
      setSearchText("");
    } else {
      setSearchMode(false);
      Keyboard.dismiss();
    }
  };

  // Render contact row
  const renderContact = ({
    item,
  }: {
    item: Contact;
  }) => {
    return (
      <Pressable
        onPress={() => startConversation(item)}
        style={({ pressed }) => [
          styles.contactRow,
          pressed && styles.pressedItem,
        ]}
      >

        {/* Contact avatar */}
        <View style={styles.avatarContainer}>

          <View
            style={[
              styles.avatar,
              {
                backgroundColor: item.avatarColor,
              },
            ]}
          >
            <Text style={styles.avatarText}>
              {item.initials}
            </Text>
          </View>

          {item.isOnline && (
            <View style={styles.onlineIndicator} />
          )}

        </View>

        {/* Contact information */}
        <View style={styles.contactContent}>

          <Text
            style={styles.contactName}
            numberOfLines={1}
          >
            {item.name}
          </Text>

          <Text
            style={[
              styles.contactStatus,
              item.isOnline &&
                styles.onlineStatus,
            ]}
            numberOfLines={1}
          >
            {item.status}
          </Text>

        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top"]}
    >
      <StatusBar style="light" />

      {/* Top navigation bar */}
      <View style={styles.header}>

        <Pressable
          onPress={handleBack}
          hitSlop={10}
          accessibilityLabel="Go back"
          style={styles.headerButton}
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#FFFFFF"
          />
        </Pressable>

        {searchMode ? (
          <>
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              placeholderTextColor="#D6E5F2"
              value={searchText}
              onChangeText={setSearchText}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              selectionColor="#FFFFFF"
              returnKeyType="search"
              onSubmitEditing={() =>
                Keyboard.dismiss()
              }
            />

            <Pressable
              onPress={clearSearch}
              style={styles.headerButton}
              hitSlop={10}
            >
              <Ionicons
                name="close"
                size={26}
                color="#FFFFFF"
              />
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.headerTitle}>
              New Message
            </Text>

            <Pressable
              onPress={() => setSearchMode(true)}
              style={styles.headerButton}
              hitSlop={10}
              accessibilityLabel="Search contacts"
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

      {/* Contacts and actions */}
      <FlatList
        style={styles.list}
        data={filteredContacts}
        keyExtractor={(item) => item.id}
        renderItem={renderContact}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}

        ListHeaderComponent={
          <View>

            {/* Main actions */}
            {!searchMode && (
              <View style={styles.actionsContainer}>

                <ActionItem
                  icon="people-outline"
                  title="New Group"
                  onPress={createGroup}
                />

                <ActionItem
                  icon="megaphone-outline"
                  title="New Channel"
                  onPress={createChannel}
                />

              </View>
            )}

            {/* Contacts section */}
            <View style={styles.sectionHeader}>

              <Text style={styles.sectionTitle}>
                {searchMode
                  ? "Search Results"
                  : "Contacts"}
              </Text>

              <Text style={styles.sectionCount}>
                {filteredContacts.length}
              </Text>

            </View>
          </View>
        }

        ListEmptyComponent={
          <View style={styles.emptyContainer}>

            <View style={styles.emptyCircle}>
              <Ionicons
                name="person-outline"
                size={53}
                color="#82B5D8"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No contacts found
            </Text>

            <Text style={styles.emptyDescription}>
              Try searching for another name
              or username.
            </Text>

            <Pressable
              onPress={() => setSearchText("")}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>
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

  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 13,
  },

  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 18,
    color: "#FFFFFF",
    paddingHorizontal: 12,
  },

  list: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  listContent: {
    paddingBottom: 50,
  },

  actionsContainer: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 5,
  },

  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 64,
    paddingLeft: 16,
    backgroundColor: "#FFFFFF",
  },

  actionIcon: {
    width: 52,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  actionContent: {
    flex: 1,
    height: 64,
    justifyContent: "center",
    borderBottomWidth: 0.5,
    borderBottomColor: "#E8EDF1",
  },

  actionTitle: {
    fontSize: 17,
    fontWeight: "500",
    color: "#222D35",
  },

  sectionHeader: {
    backgroundColor: "#F0F4F7",
    paddingHorizontal: 19,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#4B89B4",
  },

  sectionCount: {
    fontSize: 14,
    fontWeight: "500",
    color: "#8296A5",
  },

  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 74,
    backgroundColor: "#FFFFFF",
    paddingLeft: 16,
  },

  pressedItem: {
    backgroundColor: "#EDF4F9",
  },

  avatarContainer: {
    position: "relative",
    marginRight: 14,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  onlineIndicator: {
    position: "absolute",
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: "#4ACB77",
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  contactContent: {
    flex: 1,
    justifyContent: "center",
    minHeight: 74,
    paddingRight: 16,
    borderBottomWidth: 0.6,
    borderBottomColor: "#E6EBEF",
  },

  contactName: {
    fontSize: 17,
    fontWeight: "600",
    color: "#222D35",
    marginBottom: 5,
  },

  contactStatus: {
    fontSize: 14,
    color: "#89949E",
  },

  onlineStatus: {
    color: "#2AABEE",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 90,
    paddingHorizontal: 30,
  },

  emptyCircle: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: "#EDF7FD",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 21,
    fontWeight: "600",
    color: "#263743",
  },

  emptyDescription: {
    fontSize: 15,
    color: "#89949E",
    lineHeight: 22,
    marginTop: 10,
    textAlign: "center",
  },

  clearButton: {
    marginTop: 23,
    backgroundColor: "#EAF6FD",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
  },

  clearButtonText: {
    color: "#2AABEE",
    fontSize: 16,
    fontWeight: "600",
  },
});
import { useMessages } from "../context/MessagesContext";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useRouter } from "expo-router";

import { StatusBar } from "expo-status-bar";

import React, {
  useState,
} from "react";

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import ChatRow from "../components/ChatRow";

import SideMenu from "../components/SideMenu";

import type { ChatItem } from "../data/chatData";

export default function ChatListScreen() {
  const router = useRouter();

  const [menuVisible, setMenuVisible] =
    useState(false);

  const { chats, markRead } = useMessages();

  // Open selected conversation
  const openChat = (chat: ChatItem) => {

    // Mark conversation as read
    markRead(chat.id);

    if (chat.type === "group") {
      router.push({
        pathname: "/group-chat",
        params: {
          id: chat.id,
        },
      });

      return;
    }

    if (chat.type === "channel") {
      router.push({
        pathname: "/channel-feed",
        params: {
          id: chat.id,
        },
      });

      return;
    }

    router.push({
      pathname: "/private-chat",
      params: {
        id: chat.id,
      },
    });
  };

  // Open global search
  const openSearch = () => {
    router.push("/global-search");
  };

  // Open contacts
  const openContacts = () => {
    setMenuVisible(false);

    router.push("/contacts");
  };

  // Open settings
  const openSettings = () => {
    setMenuVisible(false);

    router.push("/settings");
  };

  // Open new message screen
  const openNewMessage = () => {
    setMenuVisible(false);

    router.push("/new-message");
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top"]}
    >
      <StatusBar style="light" />

      {/* Telegram header */}
      <View style={styles.header}>

        <Pressable
          style={styles.headerButton}
          onPress={() => setMenuVisible(true)}
          hitSlop={8}
          accessibilityLabel="Open menu"
        >
          <Ionicons
            name="menu"
            size={29}
            color="#FFFFFF"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Telegram
        </Text>

        <Pressable
          style={styles.headerButton}
          onPress={openSearch}
          hitSlop={8}
          accessibilityLabel="Search"
        >
          <Ionicons
            name="search"
            size={25}
            color="#FFFFFF"
          />
        </Pressable>

      </View>

      {/* Conversations */}
      <View style={styles.content}>

        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ChatRow
              chat={item}
              onPress={() => openChat(item)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="chatbubbles-outline"
                size={75}
                color="#B7C6D1"
              />

              <Text style={styles.emptyTitle}>
                No conversations yet
              </Text>

              <Text style={styles.emptyDescription}>
                Start a new message to begin chatting.
              </Text>
            </View>
          }
        />

        {/* Compose floating button */}
        <Pressable
          onPress={openNewMessage}
          accessibilityLabel="New message"
          style={({ pressed }) => [
            styles.composeButton,
            pressed && styles.composePressed,
          ]}
        >
          <Ionicons
            name="pencil"
            size={26}
            color="#FFFFFF"
          />
        </Pressable>

      </View>

      {/* Navigation drawer */}
      <SideMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onContacts={openContacts}
        onSettings={openSettings}
        onNewMessage={openNewMessage}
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

    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3,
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
    fontSize: 21,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 13,
  },

  content: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  listContent: {
    paddingBottom: 110,
  },

  composeButton: {
    position: "absolute",
    bottom: 28,
    right: 21,
    width: 59,
    height: 59,
    borderRadius: 30,
    backgroundColor: "#4BA8DF",
    alignItems: "center",
    justifyContent: "center",

    elevation: 6,

    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.22,
    shadowRadius: 5,
  },

  composePressed: {
    transform: [{ scale: 0.94 }],
    backgroundColor: "#3098D5",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 130,
    paddingHorizontal: 30,
  },

  emptyTitle: {
    fontSize: 21,
    fontWeight: "600",
    color: "#263743",
    marginTop: 18,
  },

  emptyDescription: {
    fontSize: 15,
    color: "#89949E",
    marginTop: 9,
    textAlign: "center",
  },
});
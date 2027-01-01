import { useMessages } from "../context/MessagesContext";
﻿import Ionicons from "@expo/vector-icons/Ionicons";

import { useRouter } from "expo-router";

import { StatusBar } from "expo-status-bar";

import {
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import type { ChatItem } from "../data/chatData";

import type { MessageItem } from "../data/messageData";

export default function GlobalSearchScreen() {
  const { messages: messageData, chats: chatData } = useMessages();
  const router = useRouter();

  const searchRef = useRef<TextInput>(null);

  const [searchText, setSearchText] =
    useState("");

  const query = searchText.trim().toLowerCase();

  // Search conversations
  const filteredChats = useMemo(() => {
    if (!query) {
      return [];
    }

    return chatData.filter((chat) =>
      chat.name.toLowerCase().includes(query)
    );
  }, [query, chatData]);

  // Search messages
  const filteredMessages = useMemo(() => {
    if (!query) {
      return [];
    }

    return messageData.filter((message) =>
      message.text.toLowerCase().includes(query)
    );
  }, [query, messageData]);

  // Suggested conversations
  const suggestedChats = chatData.slice(0, 6);

  // Return to chat list
  const handleBack = () => {
    Keyboard.dismiss();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/chat-list");
    }
  };

  // Clear search
  const clearSearch = () => {
    setSearchText("");

    searchRef.current?.focus();
  };

  // Open the selected conversation
  const openConversation = (
    chat: ChatItem,
    messageId?: string
  ) => {
    Keyboard.dismiss();

    const params = {
      id: chat.id,
      ...(messageId ? { messageId } : {}),
    };

    if (chat.type === "group") {
      router.push({
        pathname: "/group-chat",
        params,
      });

      return;
    }

    if (chat.type === "channel") {
      router.push({
        pathname: "/channel-feed",
        params,
      });

      return;
    }

    router.push({
      pathname: "/private-chat",
      params,
    });
  };

  // Highlight matching text
  const highlightText = (text: string) => {
    if (!query) {
      return text;
    }

    const index = text
      .toLowerCase()
      .indexOf(query);

    if (index === -1) {
      return text;
    }

    const before = text.slice(0, index);

    const matched = text.slice(
      index,
      index + query.length
    );

    const after = text.slice(
      index + query.length
    );

    return (
      <>
        {before}

        <Text style={styles.highlight}>
          {matched}
        </Text>

        {after}
      </>
    );
  };

  // Conversation avatar
  const renderAvatar = (chat: ChatItem) => (
    <View
      style={[
        styles.avatar,
        {
          backgroundColor: chat.avatarColor,
        },
      ]}
    >
      {chat.type === "group" ? (
        <Ionicons
          name="people"
          size={26}
          color="#FFFFFF"
        />
      ) : chat.type === "channel" ? (
        <Ionicons
          name="megaphone"
          size={24}
          color="#FFFFFF"
        />
      ) : (
        <Text style={styles.avatarText}>
          {chat.initials}
        </Text>
      )}
    </View>
  );

  // Conversation type
  const getChatDescription = (chat: ChatItem) => {
    if (chat.type === "group") {
      return "Group";
    }

    if (chat.type === "channel") {
      return "Channel";
    }

    return chat.isOnline
      ? "online"
      : "last seen recently";
  };

  // Render chat results
  const renderChatResult = (chat: ChatItem) => (
    <Pressable
      key={chat.id}
      onPress={() => openConversation(chat)}
      style={({ pressed }) => [
        styles.resultRow,
        pressed && styles.pressedRow,
      ]}
    >
      {renderAvatar(chat)}

      <View style={styles.resultContent}>

        <View style={styles.nameRow}>
          <Text
            style={styles.chatName}
            numberOfLines={1}
          >
            {highlightText(chat.name)}
          </Text>

          {chat.isMuted && (
            <Ionicons
              name="volume-mute"
              size={15}
              color="#9AA8B3"
            />
          )}
        </View>

        <Text
          style={[
            styles.chatDescription,
            chat.isOnline && styles.onlineText,
          ]}
        >
          {getChatDescription(chat)}
        </Text>

      </View>
    </Pressable>
  );

  // Render message results
  const renderMessageResult = (
    message: MessageItem
  ) => {
    const chat = chatData.find(
      (item) => item.id === message.chatId
    );

    if (!chat) {
      return null;
    }

    return (
      <Pressable
        key={message.id}
        onPress={() =>
          openConversation(chat, message.id)
        }
        style={({ pressed }) => [
          styles.resultRow,
          pressed && styles.pressedRow,
        ]}
      >
        {renderAvatar(chat)}

        <View style={styles.resultContent}>

          <View style={styles.messageHeader}>
            <Text
              numberOfLines={1}
              style={styles.messageChatName}
            >
              {chat.name}
            </Text>

            <Text style={styles.messageTime}>
              {message.time}
            </Text>
          </View>

          <Text
            numberOfLines={2}
            style={styles.messageText}
          >
            {message.isMine && (
              <Text style={styles.senderName}>
                You:{" "}
              </Text>
            )}

            {message.senderName && (
              <Text style={styles.senderName}>
                {message.senderName}:{" "}
              </Text>
            )}

            {highlightText(message.text)}
          </Text>

        </View>
      </Pressable>
    );
  };

  const noResults =
    query.length > 0 &&
    filteredChats.length === 0 &&
    filteredMessages.length === 0;

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top"]}
    >
      <StatusBar style="light" />

      {/* Search header */}
      <View style={styles.header}>

        <Pressable
          onPress={handleBack}
          hitSlop={10}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#FFFFFF"
          />
        </Pressable>

        <TextInput
          ref={searchRef}
          value={searchText}
          onChangeText={setSearchText}
          style={styles.searchInput}
          placeholder="Search"
          placeholderTextColor="#D3E3F0"
          selectionColor="#FFFFFF"
          autoFocus
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          onSubmitEditing={() => Keyboard.dismiss()}
        />

        {searchText.length > 0 && (
          <Pressable
            onPress={clearSearch}
            hitSlop={10}
            style={styles.clearButton}
          >
            <Ionicons
              name="close"
              size={25}
              color="#FFFFFF"
            />
          </Pressable>
        )}

      </View>

      {/* Search content */}
      <ScrollView
        style={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* Suggested chats */}
        {!query && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Suggested Chats
              </Text>
            </View>

            {suggestedChats.map(renderChatResult)}

            <View style={styles.searchHint}>
              <Ionicons
                name="search-outline"
                size={47}
                color="#B5C3CE"
              />

              <Text style={styles.hintTitle}>
                Search Telegram
              </Text>

              <Text style={styles.hintDescription}>
                Find people, groups, channels
                {"\n"}
                and messages.
              </Text>
            </View>
          </>
        )}

        {/* Chats section */}
        {query.length > 0 &&
          filteredChats.length > 0 && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Chats
                </Text>

                <Text style={styles.resultCount}>
                  {filteredChats.length}
                </Text>
              </View>

              {filteredChats.map(renderChatResult)}
            </>
          )}

        {/* Messages section */}
        {query.length > 0 &&
          filteredMessages.length > 0 && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Messages
                </Text>

                <Text style={styles.resultCount}>
                  {filteredMessages.length}
                </Text>
              </View>

              {filteredMessages.map(
                renderMessageResult
              )}
            </>
          )}

        {/* Empty search state */}
        {noResults && (
          <View style={styles.emptyContainer}>

            <View style={styles.emptyIcon}>
              <Ionicons
                name="search-outline"
                size={55}
                color="#8BBADB"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No results found
            </Text>

            <Text style={styles.emptyDescription}>
              We couldn't find anything for
              {"\n"}
              "{searchText.trim()}"
            </Text>

            <Pressable
              onPress={clearSearch}
              style={styles.tryAgainButton}
            >
              <Text style={styles.tryAgainText}>
                Clear Search
              </Text>
            </Pressable>

          </View>
        )}

      </ScrollView>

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
    backgroundColor: "#517DA2",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    elevation: 4,
    zIndex: 2,
  },

  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },

  searchInput: {
    flex: 1,
    height: 48,
    color: "#FFFFFF",
    fontSize: 19,
    paddingHorizontal: 12,
  },

  clearButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  scrollContent: {
    paddingBottom: 45,
  },

  sectionHeader: {
    backgroundColor: "#F0F4F7",
    paddingHorizontal: 18,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    fontSize: 15,
    color: "#4B89B4",
    fontWeight: "600",
  },

  resultCount: {
    color: "#8296A5",
    fontSize: 14,
    fontWeight: "500",
  },

  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 15,
    backgroundColor: "#FFFFFF",
    minHeight: 74,
  },

  pressedRow: {
    backgroundColor: "#EDF4F9",
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  avatarText: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "600",
  },

  resultContent: {
    flex: 1,
    minHeight: 74,
    justifyContent: "center",
    paddingVertical: 12,
    paddingRight: 16,
    borderBottomWidth: 0.6,
    borderBottomColor: "#E6EBEF",
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  chatName: {
    fontSize: 17,
    fontWeight: "600",
    color: "#202B33",
    flexShrink: 1,
  },

  chatDescription: {
    fontSize: 14,
    color: "#89949E",
    marginTop: 5,
  },

  onlineText: {
    color: "#2AABEE",
  },

  messageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
    gap: 8,
  },

  messageChatName: {
    flex: 1,
    fontSize: 17,
    fontWeight: "600",
    color: "#202B33",
  },

  messageTime: {
    fontSize: 12,
    color: "#89949E",
  },

  messageText: {
    fontSize: 15,
    lineHeight: 21,
    color: "#7D8993",
  },

  highlight: {
    color: "#168DD1",
    fontWeight: "700",
  },

  senderName: {
    color: "#517DA2",
    fontWeight: "500",
  },

  searchHint: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 38,
  },

  hintTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#536674",
    marginTop: 13,
  },

  hintDescription: {
    fontSize: 15,
    color: "#94A2AD",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 7,
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingTop: 100,
  },

  emptyIcon: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: "#EDF7FD",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  emptyTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "#283B48",
    marginBottom: 12,
  },

  emptyDescription: {
    textAlign: "center",
    fontSize: 16,
    color: "#89949E",
    lineHeight: 24,
  },

  tryAgainButton: {
    marginTop: 25,
    paddingHorizontal: 25,
    paddingVertical: 12,
    backgroundColor: "#EAF6FD",
    borderRadius: 22,
  },

  tryAgainText: {
    color: "#2AABEE",
    fontSize: 16,
    fontWeight: "600",
  },
});
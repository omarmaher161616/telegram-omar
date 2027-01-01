import Ionicons from "@expo/vector-icons/Ionicons";

import React from "react";

import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";

import { ChatItem } from "../data/chatData";

interface ChatRowProps {
  chat: ChatItem;
  onPress: () => void;
}

export default function ChatRow({
  chat,
  onPress,
}: ChatRowProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        chat.isPinned && styles.pinnedContainer,
        pressed && styles.pressedContainer,
      ]}
    >

      {/* Avatar */}
      <View style={styles.avatarWrapper}>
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
              size={29}
              color="#FFFFFF"
            />
          ) : chat.type === "channel" ? (
            <Ionicons
              name="megaphone"
              size={27}
              color="#FFFFFF"
            />
          ) : (
            <Text style={styles.avatarText}>
              {chat.initials}
            </Text>
          )}
        </View>

        {/* Online indicator */}
        {chat.isOnline && (
          <View style={styles.onlineIndicator} />
        )}
      </View>

      {/* Chat information */}
      <View style={styles.chatContent}>

        {/* First row */}
        <View style={styles.topRow}>

          <View style={styles.nameContainer}>

            {chat.type === "group" && (
              <Ionicons
                name="people"
                size={16}
                color="#737E87"
              />
            )}

            {chat.type === "channel" && (
              <Ionicons
                name="megaphone"
                size={15}
                color="#737E87"
              />
            )}

            <Text
              style={styles.chatName}
              numberOfLines={1}
            >
              {chat.name}
            </Text>

            {chat.isMuted && (
              <Ionicons
                name="volume-mute"
                size={15}
                color="#A2ACB5"
              />
            )}

          </View>

          {/* Message time */}
          <View style={styles.timeContainer}>

            {chat.isOutgoing && (
              <Ionicons
                name={
                  chat.isRead
                    ? "checkmark-done"
                    : "checkmark"
                }
                size={18}
                color="#4BA3D3"
              />
            )}

            <Text style={styles.timeText}>
              {chat.time}
            </Text>

          </View>
        </View>

        {/* Second row */}
        <View style={styles.bottomRow}>

          <Text
            numberOfLines={1}
            style={styles.lastMessage}
          >
            {chat.senderName && (
              <Text style={styles.senderName}>
                {chat.senderName}:{" "}
              </Text>
            )}

            {chat.isOutgoing && (
              <Text style={styles.senderName}>
                You:{" "}
              </Text>
            )}

            {chat.lastMessage}
          </Text>

          {/* Chat indicators */}
          <View style={styles.indicators}>

            {chat.isPinned && (
              <Ionicons
                name="pin"
                size={17}
                color="#9AA8B3"
              />
            )}

            {chat.unreadCount > 0 && (
              <View
                style={[
                  styles.unreadBadge,
                  chat.isMuted && styles.mutedBadge,
                ]}
              >
                <Text style={styles.unreadText}>
                  {chat.unreadCount > 99
                    ? "99+"
                    : chat.unreadCount}
                </Text>
              </View>
            )}

          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingLeft: 13,
    minHeight: 78,
  },

  pinnedContainer: {
    backgroundColor: "#F5F8FA",
  },

  pressedContainer: {
    backgroundColor: "#E9F1F7",
  },

  avatarWrapper: {
    position: "relative",
    marginRight: 12,
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "600",
  },

  onlineIndicator: {
    position: "absolute",
    right: 1,
    bottom: 1,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: "#4DCB71",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  chatContent: {
    flex: 1,
    minHeight: 78,
    justifyContent: "center",
    paddingRight: 13,
    paddingVertical: 12,
    borderBottomWidth: 0.6,
    borderBottomColor: "#E6EBEF",
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  nameContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginRight: 8,
  },

  chatName: {
    flexShrink: 1,
    fontSize: 17,
    fontWeight: "600",
    color: "#202B33",
  },

  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  timeText: {
    fontSize: 12,
    color: "#89949E",
  },

  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  lastMessage: {
    flex: 1,
    color: "#7D8993",
    fontSize: 15,
    marginRight: 8,
    lineHeight: 21,
  },

  senderName: {
    color: "#3888B8",
    fontWeight: "500",
  },

  indicators: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  unreadBadge: {
    backgroundColor: "#4BA8DF",
    minWidth: 23,
    height: 23,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },

  mutedBadge: {
    backgroundColor: "#B7C1C9",
  },

  unreadText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
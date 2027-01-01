import { useAppearance } from "../context/AppearanceContext";
import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View, StyleSheet } from "react-native";
import type { MessageItem } from "../data/messageData";

type Props = { message: MessageItem; highlighted?: boolean; fontSize?: number };

export default function MessageBubble({ message, highlighted, fontSize: customSize }: Props) {
  const { theme: t } = useAppearance();
  const fontSize = customSize ?? t.size;
  const mine = message.isMine;
  return (
    <View style={[styles.bubble, mine ? styles.outgoing : styles.incoming,
      {backgroundColor: highlighted ? t.match : mine ? t.sent : t.panel}]}>
      {!mine && !!message.senderName && <Text style={[styles.name,{color:t.highlight}]}>{message.senderName}</Text>}
      <Text selectable style={{ color: t.ink, fontSize, lineHeight: fontSize + 6 }}>
        {message.text}
      </Text>
      <View style={styles.meta}>
        <Text style={{ fontSize: 11, color: t.hint }}>{message.time}</Text>
        {mine && <Ionicons name={message.isRead ? "checkmark-done" : "checkmark"}
          size={17} color={t.highlight} accessibilityLabel={message.isRead ? "Read" : "Sent"} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { maxWidth: "85%", borderRadius: 16, paddingHorizontal: 12,
    paddingTop: 8, paddingBottom: 5, marginVertical: 3, elevation: 1 },
  outgoing: { alignSelf: "flex-end", backgroundColor: "#DFFBCF", borderBottomRightRadius: 4 },
  incoming: { alignSelf: "flex-start", backgroundColor: "white", borderBottomLeftRadius: 4 },
  meta: { flexDirection: "row", alignSelf: "flex-end", alignItems: "center", gap: 4, marginTop: 2 },
  match: { backgroundColor: "#FFF2B3" },
  name: { color: "#277EAE", fontWeight: "600", marginBottom: 3 },
});

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSession } from "./SessionContext";
import { chatData, type ChatItem } from "../data/chatData";
import { messageData, type MessageItem } from "../data/messageData";

import { contactData } from "../data/contactData";

type Room = ChatItem & {
  createdAt?: number;
  localChannel?: { description: string };
  localGroup?: { memberIds: string[]; description: string };
};

type Inbox = {
  createChannel: (name: string, description: string, color: string) => Promise<string>;
  setChannelNotifications: (id: string, enabled: boolean) => Promise<void>;
  createGroup: (name: string, ids: string[], color: string) => Promise<string>;
  chats: Room[];
  messages: MessageItem[];
  send: (id: string, text: string) => Promise<void>;
  markRead: (id: string) => void;
};

const Context = createContext<Inbox | null>(null);

export function useMessages() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing MessagesProvider");
  return value;
}

export function MessagesProvider({ children }: React.PropsWithChildren) {
  const { phoneNumber } = useSession();
  if (!phoneNumber) return <>{children}</>;
  return (
    <InboxState key={phoneNumber} storageKey={"@omar_messages_v1:" + phoneNumber}>
      {children}
    </InboxState>
  );
}

function InboxState({ children, storageKey }: React.PropsWithChildren<{storageKey: string}>) {
  const channelKey = storageKey + ":channels";
  const [channels, setChannels] = useState<Room[]>([]);
  const muteKey = storageKey + ":channel-mutes";
  const [muted, setMuted] = useState<Record<string, boolean>>({});
  const savingMute = useRef(false);
  const groupKey = storageKey + ":groups";
  const [groups, setGroups] = useState<Room[]>([]);
  const creating = useRef(false);
  const [extra, setExtra] = useState<MessageItem[]>([]);
  const saved = useRef<MessageItem[]>([]);
  const [read, setRead] = useState<string[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const writing = useRef(false);

  useEffect(() => {
    let active = true;
    Promise.all([AsyncStorage.getItem(storageKey), AsyncStorage.getItem(groupKey), AsyncStorage.getItem(muteKey), AsyncStorage.getItem(channelKey)]).then(([raw, groupRaw, muteRaw, channelRaw]) => {
      if (!active) return;
      const items = raw === null ? [] : JSON.parse(raw);
      if (!Array.isArray(items) || items.some(m => typeof m?.text !== "string" ||
          typeof m.id !== "string" || typeof m.chatId !== "string" || typeof m.time !== "string")) {
        throw new Error("Invalid message history");
      }
      const rooms = groupRaw === null ? [] : JSON.parse(groupRaw);
      if (!Array.isArray(rooms) || rooms.some(r => r?.type !== "group" || typeof r.id !== "string" ||
        typeof r.name !== "string" || !Array.isArray(r.localGroup?.memberIds))) {
        throw new Error("Invalid groups");
      }
      try {
        const prefs = JSON.parse(muteRaw ?? "{}");
        if (prefs && typeof prefs === "object" && !Array.isArray(prefs) &&
          Object.values(prefs).every(value => typeof value === "boolean")) setMuted(prefs);
      } catch {
        // An invalid optional preference must not prevent opening the inbox.
        setMuted({});
      }
      const storedChannels = channelRaw === null ? [] : JSON.parse(channelRaw);
      if (!Array.isArray(storedChannels) || storedChannels.some(room =>
        room?.type !== "channel" || typeof room.id !== "string" ||
        typeof room.name !== "string" || typeof room.localChannel?.description !== "string"
      )) throw new Error("Invalid channel data");
      setChannels(storedChannels);
      setGroups(rooms);
      saved.current = items;
      setExtra(items);
      setState("ready");
    }).catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, [storageKey, groupKey, muteKey, channelKey, attempt]);

  const markRead = useCallback((id: string) => {
    setRead(ids => ids.includes(id) ? ids : [...ids, id]);
  }, []);

  const createGroup = useCallback(async (input: string, ids: string[], color: string) => {
    const name = input.trim();
    const memberIds = [...new Set(ids)].filter(id => contactData.some(c => c.id === id));
    if (!name || !memberIds.length || creating.current) throw new Error("Invalid group");
    creating.current = true;
    try {
      const now = new Date();
      const id = "group-" + now.getTime() + "-" + groups.length;
      const group: Room = {
        id, name, type: "group", avatarColor: color, initials: name.slice(0, 2).toUpperCase(),
        lastMessage: "You created this group", createdAt: now.getTime(), unreadCount: 0,
        time: now.toLocaleTimeString("en-US", {hour:"numeric", minute:"2-digit"}),
        localGroup: {memberIds, description: "Created by Omar Al-Hatto · " + name},
      };
      const next = [group, ...groups];
      await AsyncStorage.setItem(groupKey, JSON.stringify(next));
      setGroups(next);
      return id;
    } finally {
      creating.current = false;
    }
  }, [groups, groupKey]);

  const createChannel = useCallback(async (input: string, description: string, color: string) => {
    const name = input.trim();
    if (!name || creating.current) throw new Error("Invalid channel");
    creating.current = true;
    try {
      const now = new Date();
      const id = "local_" + now.getTime().toString(36) + "_" + channels.length;
      const room: Room = {
        id, name, type: "channel", avatarColor: color, createdAt: now.getTime(),
        initials: Array.from(name).slice(0, 2).join("").toUpperCase(),
        localChannel: { description: description.trim() },
        lastMessage: "First photo from " + name,
        time: now.toLocaleTimeString("en-US", {hour:"numeric", minute:"2-digit"}),
        unreadCount: 0, isMuted: false,
      };
      const next = [room, ...channels];
      await AsyncStorage.setItem(channelKey, JSON.stringify(next));
      setChannels(next);
      return id;
    } finally {
      creating.current = false;
    }
  }, [channelKey, channels]);

  const allRooms = useMemo<Room[]>(() => [...channels, ...groups, ...chatData], [channels, groups]);
  const setChannelNotifications = useCallback(async (id: string, enabled: boolean) => {
    if (savingMute.current || !allRooms.some(room => room.type === "channel" && room.id === id))
      throw new Error("Channel unavailable");
    savingMute.current = true;
    try {
      const next = { ...muted, [id]: !enabled };
      await AsyncStorage.setItem(muteKey, JSON.stringify(next));
      setMuted(next);
    } finally {
      savingMute.current = false;
    }
  }, [allRooms, muted, muteKey]);

  const send = useCallback(async (chatId: string, body: string) => {
    const text = body.trim();
    if (!text || !allRooms.some(c => c.id === chatId) || writing.current) {
      throw new Error("Cannot send");
    }
    const now = new Date();
    const message: MessageItem = {
      id: "sent-" + now.getTime() + "-" + saved.current.length,
      text, chatId, isMine: true, isRead: false,
      time: now.toLocaleTimeString("en-US", {hour: "numeric", minute: "2-digit"}),
    };
    writing.current = true;
    try {
      const next = [...saved.current, message];
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      saved.current = next;
      setExtra(next);
      markRead(chatId);
    } finally {
      writing.current = false;
    }
  }, [storageKey, markRead, allRooms]);

  // Stable post IDs preserve saved reactions and search targets across restarts.
  const messages = useMemo<MessageItem[]>(() => {
    const posts = channels.flatMap(room => [
      { id: room.id + "_welcome", chatId: room.id, time: room.time, isMine: false,
        text: "Welcome to " + room.name + "!" },
      { id: room.id + "_photo", chatId: room.id, time: room.time, isMine: false,
        text: room.lastMessage },
    ]);
    return [...messageData, ...extra, ...posts];
  }, [extra, channels]);
  const chats = useMemo(() => {
    const last = new Map<string, MessageItem>();
    extra.forEach(m => last.set(m.chatId, m));
    const activity = (room: Room) => {
      const recent = last.get(room.id);
      return recent ? Number(recent.id.split("-")[1]) || 0 : room.createdAt ?? 0;
    };
    return allRooms.map((room): Room => {
      const chat = room.type === "channel" && typeof muted[room.id] === "boolean"
        ? { ...room, isMuted: muted[room.id] } : room;
      const m = last.get(chat.id);
      if (m) return { ...chat, lastMessage: m.text, time: m.time, isOutgoing: true,
        isRead: false, unreadCount: 0, senderName: undefined };
      return read.includes(chat.id) ? { ...chat, unreadCount: 0 } : chat;
    }).sort((a,b) => Number(!!b.isPinned) - Number(!!a.isPinned) ||
      activity(b) - activity(a));
  }, [extra, read, allRooms, muted]);

  if (state !== "ready") return (
    <View style={{flex:1,alignItems:"center",justifyContent:"center",backgroundColor:"white"}}>
      {state === "loading" ? <ActivityIndicator color="#2AABEE" /> :
        <Pressable onPress={() => {setState("loading"); setAttempt(n=>n+1);}}>
          <Text style={{padding:24,color:"#3175A2"}}>Could not load messages. Tap to retry.</Text>
        </Pressable>}
    </View>
  );
  return <Context.Provider value={{ chats, messages, send, markRead, createGroup, createChannel, setChannelNotifications }}>{children}</Context.Provider>;
}

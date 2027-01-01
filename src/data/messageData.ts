import { chatData } from "./chatData";

export interface MessageItem {
  id: string;
  chatId: string;
  text: string;
  time: string;
  isMine: boolean;
  senderName?: string;
  isRead?: boolean;
}

const previousMessages: MessageItem[] = [
  {
    id: "m1",
    chatId: "101",
    text: "Good morning! How are you?",
    time: "10:10 AM",
    isMine: false,
  },
  {
    id: "m2",
    chatId: "101",
    text: "I'm fine, thanks!",
    time: "10:15 AM",
    isMine: true,
    isRead: true,
  },
  {
    id: "m3",
    chatId: "101",
    text: "Did you finish the React Native project?",
    time: "11:20 AM",
    isMine: false,
  },
  {
    id: "m4",
    chatId: "101",
    text: "Yes, I finished it yesterday.",
    time: "11:25 AM",
    isMine: true,
    isRead: true,
  },

  {
    id: "m5",
    chatId: "201",
    text: "Welcome to our development team!",
    time: "9:00 AM",
    isMine: false,
    senderName: "Adam",
  },
  {
    id: "m6",
    chatId: "201",
    text: "Let's discuss the project requirements.",
    time: "9:20 AM",
    isMine: false,
    senderName: "Lina",
  },
  {
    id: "m7",
    chatId: "201",
    text: "I will work on the mobile interface.",
    time: "9:30 AM",
    isMine: true,
    isRead: true,
  },

  {
    id: "m8",
    chatId: "301",
    text: "React Native makes mobile development easier.",
    time: "8:30 AM",
    isMine: false,
  },
  {
    id: "m9",
    chatId: "301",
    text: "Discover the latest technology trends.",
    time: "9:15 AM",
    isMine: false,
  },

  {
    id: "m10",
    chatId: "102",
    text: "Can you help me with my assignment?",
    time: "10:00 AM",
    isMine: false,
  },
  {
    id: "m11",
    chatId: "102",
    text: "Of course, send me the details.",
    time: "10:05 AM",
    isMine: true,
    isRead: true,
  },

  {
    id: "m12",
    chatId: "103",
    text: "We have a university meeting today.",
    time: "8:45 AM",
    isMine: false,
  },
  {
    id: "m13",
    chatId: "103",
    text: "What time should we meet?",
    time: "9:10 AM",
    isMine: true,
    isRead: true,
  },

  {
    id: "m14",
    chatId: "202",
    text: "Has anyone completed the database assignment?",
    time: "8:15 AM",
    isMine: false,
    senderName: "Ahmad",
  },
  {
    id: "m15",
    chatId: "202",
    text: "I finished it last night.",
    time: "8:40 AM",
    isMine: false,
    senderName: "Khaled",
  },

  {
    id: "m16",
    chatId: "104",
    text: "I sent you the presentation.",
    time: "9:10 AM",
    isMine: false,
  },

  {
    id: "m17",
    chatId: "302",
    text: "Explore these creative design ideas.",
    time: "8:00 AM",
    isMine: false,
  },

  {
    id: "m18",
    chatId: "105",
    text: "Are you coming to university tomorrow?",
    time: "6:00 PM",
    isMine: false,
  },

  {
    id: "m19",
    chatId: "106",
    text: "I have a new idea for our project.",
    time: "5:00 PM",
    isMine: false,
  },

  {
    id: "m20",
    chatId: "203",
    text: "Our exam is next week.",
    time: "4:20 PM",
    isMine: false,
    senderName: "Sara",
  },

  {
    id: "m21",
    chatId: "107",
    text: "How is your final project going?",
    time: "3:15 PM",
    isMine: false,
  },

  {
    id: "m22",
    chatId: "108",
    text: "The photos look beautiful.",
    time: "2:30 PM",
    isMine: false,
  },

  {
    id: "m23",
    chatId: "109",
    text: "I tested the mobile application.",
    time: "1:20 PM",
    isMine: false,
  },
];

// Include the latest message from every conversation
const latestMessages: MessageItem[] = chatData.map(
  (chat) => ({
    id: `latest-${chat.id}`,
    chatId: chat.id,
    text: chat.lastMessage,
    time: chat.time,
    isMine: chat.isOutgoing ?? false,
    isRead: chat.isRead,
    senderName: chat.senderName,
  })
);

export const messageData: MessageItem[] = [
  ...previousMessages,
  ...latestMessages,
];
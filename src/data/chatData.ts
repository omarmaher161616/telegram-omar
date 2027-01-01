export type ChatType = "private" | "group" | "channel";

export interface ChatItem {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  lastMessage: string;
  time: string;
  type: ChatType;
  unreadCount: number;
  isPinned?: boolean;
  isMuted?: boolean;
  isOnline?: boolean;
  isOutgoing?: boolean;
  isRead?: boolean;
  senderName?: string;
}

export const chatData: ChatItem[] = [
  {
    id: "101",
    name: "Yousef Khalil",
    initials: "YK",
    avatarColor: "#E58B4A",
    lastMessage: "Are you ready for tomorrow?",
    time: "11:45 AM",
    type: "private",
    unreadCount: 3,
    isPinned: true,
    isOnline: true,
  },

  {
    id: "201",
    name: "Mobile Developers",
    initials: "MD",
    avatarColor: "#6388D9",
    lastMessage: "I uploaded the new project files.",
    time: "11:32 AM",
    type: "group",
    unreadCount: 12,
    isPinned: true,
    senderName: "Adam",
  },

  {
    id: "301",
    name: "Technology Daily",
    initials: "TD",
    avatarColor: "#26A89A",
    lastMessage: "5 useful tools for every developer.",
    time: "11:15 AM",
    type: "channel",
    unreadCount: 24,
    isMuted: true,
  },

  {
    id: "102",
    name: "Lina Nasser",
    initials: "LN",
    avatarColor: "#D56E9A",
    lastMessage: "Thank you so much!",
    time: "10:58 AM",
    type: "private",
    unreadCount: 0,
    isOutgoing: true,
    isRead: true,
    isOnline: true,
  },

  {
    id: "103",
    name: "Ahmad Hamdan",
    initials: "AH",
    avatarColor: "#7C68CC",
    lastMessage: "Let's meet at the library.",
    time: "10:40 AM",
    type: "private",
    unreadCount: 2,
  },

  {
    id: "202",
    name: "University Friends",
    initials: "UF",
    avatarColor: "#E7A23A",
    lastMessage: "The lecture starts at 12.",
    time: "10:24 AM",
    type: "group",
    unreadCount: 7,
    isMuted: true,
    senderName: "Sara",
  },

  {
    id: "104",
    name: "Mariam Saleh",
    initials: "MS",
    avatarColor: "#48A878",
    lastMessage: "I will check it later.",
    time: "9:51 AM",
    type: "private",
    unreadCount: 0,
    isOutgoing: true,
    isRead: false,
  },

  {
    id: "302",
    name: "Design Inspiration",
    initials: "DI",
    avatarColor: "#D46B55",
    lastMessage: "Minimal mobile UI collection.",
    time: "9:30 AM",
    type: "channel",
    unreadCount: 5,
  },

  {
    id: "105",
    name: "Omar Zaid",
    initials: "OZ",
    avatarColor: "#4398D1",
    lastMessage: "See you soon!",
    time: "Yesterday",
    type: "private",
    unreadCount: 0,
  },

  {
    id: "106",
    name: "Huda Jamal",
    initials: "HJ",
    avatarColor: "#B875CB",
    lastMessage: "That sounds amazing!",
    time: "Yesterday",
    type: "private",
    unreadCount: 0,
    isOutgoing: true,
    isRead: true,
  },

  {
    id: "203",
    name: "Study Partners",
    initials: "SP",
    avatarColor: "#48A6A6",
    lastMessage: "Don't forget the assignment.",
    time: "Yesterday",
    type: "group",
    unreadCount: 4,
    senderName: "Lina",
  },

  {
    id: "107",
    name: "Khaled Adel",
    initials: "KA",
    avatarColor: "#E17A72",
    lastMessage: "Good luck with your presentation.",
    time: "Monday",
    type: "private",
    unreadCount: 0,
  },

  {
    id: "108",
    name: "Sara Mahmoud",
    initials: "SM",
    avatarColor: "#7794D8",
    lastMessage: "Can you send me the photos?",
    time: "Sunday",
    type: "private",
    unreadCount: 0,
    isMuted: true,
  },

  {
    id: "109",
    name: "Adam Hassan",
    initials: "AH",
    avatarColor: "#569C65",
    lastMessage: "The application works perfectly.",
    time: "Saturday",
    type: "private",
    unreadCount: 0,
    isOutgoing: true,
    isRead: true,
  },
];
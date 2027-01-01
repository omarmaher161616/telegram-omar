import { contactData } from "./contactData";
import type { MessageItem } from "./messageData";

type GroupDetails = {
  memberIds: string[];
  description: string;
  sampleDay: string;
};

// Omar is the current user and is counted separately.
export const groupData: Record<string, GroupDetails> = {
  "201": {
    memberIds: ["109", "102", "101", "103"],
    description: "Our mobile development team. Share builds, review screens and plan the next demo.",
    sampleDay: "May 28, 2026",
  },
  "202": {
    memberIds: ["108", "103", "107", "104", "106"],
    description: "Lecture times, assignment reminders and campus news.",
    sampleDay: "May 28, 2026",
  },
  "203": {
    memberIds: ["102", "108"],
    description: "A study circle for revision plans, notes and practice questions.",
    sampleDay: "May 27, 2026",
  },
};

export function groupMembers(id: string, selected?: string[]) {
  const ids = selected ?? groupData[id]?.memberIds ?? [];
  return contactData.filter(contact => ids.includes(contact.id));
}

export function messageDay(message: MessageItem) {
  // MessagesContext gives new messages an id of sent-<milliseconds>-<sequence>.
  const match = /^sent-(\d+)-/.exec(message.id);
  if (!match) return groupData[message.chatId]?.sampleDay ?? "Earlier";
  const date = new Date(Number(match[1]));
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return "Today";
  today.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

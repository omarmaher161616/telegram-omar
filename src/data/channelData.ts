import type { MessageItem } from "./messageData";

export const reactions = ["❤️", "👍", "🔥"] as const;
export type Reaction = typeof reactions[number];

export function channelInfo(id: string) {
  if (id === "301") return {
    subscribers: "12,480 subscribers", link: "t.me/tech_daily_demo",
    description: "Short lessons, practical tools and ideas for mobile developers.",
  };
  if (id === "302") return {
    subscribers: "8,725 subscribers", link: "t.me/design_daily_demo",
    description: "Color palettes, visual studies and mobile interface inspiration.",
  };
  return { subscribers: "1 subscriber", link: "t.me/demo_" + id, description: "" };
}

// Retain message IDs so Global Search can open the matching post.
export function channelPosts(id: string, messages: MessageItem[]) {
  const items = messages.filter(m => m.chatId === id);
  return items.map((message, i) => {
    const latest = i === items.length - 1;
    let detail = "";
    if (id === "301") {
      if (latest) detail = "1. VS Code for editing\n2. Expo Go for previews\n3. Git for version history\n4. Figma for layout studies\n5. React Native DevTools for debugging";
      else if (i === 0) detail = "Try building one reusable message bubble, then change its alignment and colors with props.";
    }
    if (id === "302") {
      detail = latest ? "Pick two colors from this landscape. Use one for actions and the other for the background." :
        "Start with a simple type scale and one accent color. Check that the interface still works with larger text.";
    }
    const local = id.startsWith("local_");
    const base = local ? 1 : id === "301" ? 2178 : 1432;
    return {
      ...message, detail, hasImage: latest,
      views: Math.max(1, base - i * 329).toLocaleString("en-US"),
      counts: local ? [0, 0, 0] : [58 - 6*i, 37 + 4*i, 16 + i].map(n => Math.max(n, 1)),
    };
  });
}

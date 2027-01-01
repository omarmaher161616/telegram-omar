import {
    chatData,
    ChatItem,
} from "./chatData";

export interface Contact extends ChatItem {
  username: string;
  status: string;
}

const contactDetails: Record<
  string,
  {
    username: string;
    status: string;
  }
> = {
  "101": {
    username: "@yousef_khalil",
    status: "online",
  },

  "102": {
    username: "@lina_nasser",
    status: "online",
  },

  "103": {
    username: "@ahmad_hamdan",
    status: "last seen 5 minutes ago",
  },

  "104": {
    username: "@mariam_saleh",
    status: "last seen recently",
  },

  "105": {
    username: "@omar_zaid",
    status: "last seen 2 hours ago",
  },

  "106": {
    username: "@huda_jamal",
    status: "last seen yesterday",
  },

  "107": {
    username: "@khaled_adel",
    status: "last seen recently",
  },

  "108": {
    username: "@sara_mahmoud",
    status: "last seen 30 minutes ago",
  },

  "109": {
    username: "@adam_hassan",
    status: "last seen within a week",
  },
};

export const contactData: Contact[] = chatData
  .filter((chat) => chat.type === "private")
  .map((chat) => ({
    ...chat,

    username:
      contactDetails[chat.id]?.username ??
      `@user_${chat.id}`,

    status:
      contactDetails[chat.id]?.status ??
      "last seen recently",
  }))
  .sort((a, b) =>
    a.name.localeCompare(b.name)
  );
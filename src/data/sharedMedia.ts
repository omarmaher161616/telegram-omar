import { chatData } from "./chatData";

// Static require calls let Metro bundle all six images for offline display.
const gallery = [
  { title: "Lakeside reflections", image: require("../assets/omarGallery/lake.png") },
  { title: "Desert trail", image: require("../assets/omarGallery/dunes.png") },
  { title: "Blue hour", image: require("../assets/omarGallery/frost.png") },
  { title: "A walk along the shore", image: require("../assets/omarGallery/shore.png") },
  { title: "Pink horizon", image: require("../assets/omarGallery/rose.png") },
  { title: "Golden valley", image: require("../assets/omarGallery/amber.png") },
];

const themes = [
  ["Mobile project", "React Native notes", "Components and navigation for our next demo."],
  ["Book club", "Weekend reading", "Short stories to discuss at our next meeting."],
  ["Campus map", "Library hours", "Study rooms and quiet places around campus."],
  ["Presentation", "Presentation guide", "Our slide outline and rehearsal checklist."],
  ["Travel plan", "Walking routes", "A short trail with views of the water."],
  ["Design board", "Color studies", "Palette ideas for the new interface."],
  ["Exam review", "Study planner", "Practice topics and revision schedule."],
  ["Photo album", "Photography notes", "A guide to composition and natural light."],
  ["Release notes", "Testing checklist", "Things to check before sharing the build."],
];

export function getSharedMedia(id: string, rooms: typeof chatData = chatData) {
  const chat = rooms.find(c => c.id === id);
  const seed = Array.from(id).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 10000, 0);
  const index = Number(id) >= 101 && Number(id) <= 109 ? Number(id) - 101 : seed;
  const [topic, heading, summary] = themes[index % themes.length];
  const count = 6 - (index % 3);
  const date = (i: number) => "May " + (27 - (index % 9) - i) + ", 2026";
  const photos = Array.from({ length: count }, (_, i) => {
    const picture = gallery[(index + (index % 2 ? 5 : 1) * i) % gallery.length];
    return {
      ...picture, id: id + "-photo-" + i, date: date(i),
      sender: i % 3 === 2 ? "Omar" : chat?.name ?? "Shared album",
    };
  });

  const files = [
    { title: topic + ".pdf", ext: "PDF", size: (240 + seed % 570) + " KB", color: "#E3615B", note: summary },
    { title: "Notes - " + topic + ".docx", ext: "DOC", size: (34 + seed % 91) + " KB", color: "#4492D1", note: "Discussion notes and follow-up questions." },
    { title: topic + " assets.zip", ext: "ZIP", size: (2 + seed % 6) + ".4 MB", color: "#D99839", note: "A sample archive of the shared materials." },
  ].map((file, i) => ({ ...file, date: date(i + 2) }));

  const links = [
    { title: heading, note: summary, path: "guide" },
    { title: topic + " collection", note: "A selection of references shared in this conversation.", path: "collection" },
  ].map((link, i) => ({
    ...link, url: "https://example.org/" + encodeURIComponent(id) + "/" + link.path,
    image: photos[i].image, date: date(i + 1),
  }));
  return { chat, photos, files, links };
}

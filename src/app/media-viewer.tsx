import { useMessages } from "../context/MessagesContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo, useRef, useState } from "react";
import {
  Animated,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getSharedMedia } from "../data/sharedMedia";

type Photo = ReturnType<typeof getSharedMedia>["photos"][number];

export default function MediaViewer() {
  const { chats } = useMessages();
  const router = useRouter();
  const { id = "", photoId = "" } = useLocalSearchParams<{
    id?: string;
    photoId?: string;
  }>();
  const { chat, photos } = useMemo(() => getSharedMedia(id, chats), [id, chats]);
  const start = photos.findIndex(photo => photo.id === photoId);

  const back = () => {
    if (router.canGoBack()) router.back();
    else if (chat) router.replace({ pathname: "/shared-media", params: { id } });
    else router.replace("/chat-list");
  };

  if (!chat || start < 0) {
    return (
      <SafeAreaView style={[styles.page, styles.center]}>
        <StatusBar style="light" />
        <Text style={styles.caption}>Photo unavailable</Text>
        <Pressable onPress={back} accessibilityRole="button" style={styles.button}>
          <Text style={styles.link}>{chat ? "Back to gallery" : "Back"}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return <Gallery key={photoId} photos={photos} start={start} back={back} />;
}

function Gallery({ photos, start, back }: {
  photos: Photo[];
  start: number;
  back: () => void;
}) {
  const [index, setIndex] = useState(start);
  const [visible, setVisible] = useState(true);
  const width = useRef(0);
  const drag = useRef(new Animated.Value(0)).current;
  const photo = photos[index];
  const last = photos.length - 1;

  // All navigation methods share one index for the image and its metadata.
  function select(next: number) {
    if (next < 0 || next > last || next === index) return;
    drag.stopAnimation();
    drag.setValue(0);
    setIndex(next);
  }

  const swipe = useMemo(() => {
    function settle() {
      Animated.spring(drag, {
        toValue: 0,
        speed: 24,
        bounciness: 0,
        useNativeDriver: false,
      }).start();
    }

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => drag.stopAnimation(),
      onPanResponderMove: (_, { dx, dy }) => {
        if (Math.abs(dx) > Math.abs(dy)) {
          drag.setValue(Math.min(78, Math.max(-78, dx * 0.38)));
        }
      },
      onPanResponderRelease: (_, { dx, dy }) => {
        const threshold = Math.min(68, Math.max(32, width.current * 0.12));
        if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy)) {
          const step = dx < 0 ? 1 : -1;
          setIndex(current => Math.min(last, Math.max(0, current + step)));
        } else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
          setVisible(current => !current);
        }
        settle();
      },
      onPanResponderTerminate: settle,
    });
  }, [drag, last]);

  return (
    <SafeAreaView style={styles.page}>
      <StatusBar style="light" hidden={!visible} />
      <View
        style={styles.stage}
        onLayout={event => { width.current = event.nativeEvent.layout.width; }}
        {...swipe.panHandlers}
        accessibilityRole="imagebutton"
        accessibilityLabel={photo.title + ". Tap to toggle controls"}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={() => setVisible(current => !current)}
      >
        <Animated.View pointerEvents="none"
          style={[styles.frame, { transform: [{ translateX: drag }] }]}>
          <Image source={photo.image} style={styles.picture} resizeMode="contain" />
        </Animated.View>
      </View>

      {visible && (
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          <SafeAreaView pointerEvents="box-none" style={styles.overlay}>
            <View style={styles.top}>
              <Pressable accessibilityRole="button" accessibilityLabel="Back to gallery"
                onPress={back} style={styles.button}>
                <Ionicons name="arrow-back" size={26} color="white" />
              </Pressable>
              <View style={styles.identity}>
                <Text numberOfLines={1} style={styles.sender}>{photo.sender}</Text>
                <Text style={styles.date}>{photo.date}</Text>
              </View>
              <Text accessibilityLiveRegion="polite" style={styles.count}>
                {index + 1} / {photos.length}
              </Text>
            </View>

            <View style={styles.bottom}>
              <View style={styles.navigation}>
                <Pressable onPress={() => select(index - 1)} disabled={index === 0}
                  accessibilityLabel="Previous photo" accessibilityRole="button"
                  style={[styles.button, index === 0 && styles.disabled]}>
                  <Ionicons name="chevron-back" color="white" size={27} />
                </Pressable>
                <Text numberOfLines={2} style={[styles.caption, styles.identity]}>
                  {photo.title}
                </Text>
                <Pressable onPress={() => select(index + 1)} disabled={index === last}
                  accessibilityLabel="Next photo" accessibilityRole="button"
                  style={[styles.button, index === last && styles.disabled]}>
                  <Ionicons name="chevron-forward" color="white" size={27} />
                </Pressable>
              </View>
              <View style={styles.strip}>
                {photos.map((item, i) => (
                  <Pressable key={item.id} accessibilityRole="button"
                    accessibilityState={{ selected: i === index }}
                    accessibilityLabel={item.title} onPress={() => select(i)}
                    style={[styles.thumb, i === index && styles.selected]}>
                    <Image source={item.image} style={styles.picture} />
                  </Pressable>
                ))}
              </View>
            </View>
          </SafeAreaView>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#05070A" },
  center: { alignItems: "center", justifyContent: "center" },
  link: { color: "#73C7FF", fontSize: 16 },
  stage: { flex: 1, overflow: "hidden" },
  frame: { flex: 1 },
  picture: { width: "100%", height: "100%" },
  overlay: { flex: 1, justifyContent: "space-between" },
  top: {
    backgroundColor: "rgba(5,7,10,0.83)", flexDirection: "row", alignItems: "center",
    paddingHorizontal: 7, paddingVertical: 8, gap: 8,
  },
  button: { minWidth: 46, minHeight: 46, alignItems: "center", justifyContent: "center" },
  identity: { flex: 1 },
  sender: { color: "white", fontSize: 18, fontWeight: "600" },
  date: { color: "#CCD3DC", fontSize: 13, marginTop: 3 },
  count: {
    color: "white", fontSize: 14, fontWeight: "600", backgroundColor: "#26313D",
    marginRight: 9, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 18,
  },
  bottom: { backgroundColor: "rgba(5,7,10,0.81)", paddingHorizontal: 8, paddingBottom: 12 },
  navigation: { flexDirection: "row", alignItems: "center" },
  caption: { color: "white", fontSize: 16, textAlign: "center" },
  disabled: { opacity: 0.23 },
  strip: { flexDirection: "row", justifyContent: "center", gap: 5, marginTop: 5 },
  thumb: {
    flex: 1, maxWidth: 48, aspectRatio: 1, borderRadius: 9, overflow: "hidden",
    opacity: 0.62, borderColor: "transparent", borderWidth: 2,
  },
  selected: { borderColor: "#52BDF6", opacity: 1 },
});

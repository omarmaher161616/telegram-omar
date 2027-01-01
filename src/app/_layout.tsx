import { AppearanceProvider } from "../context/AppearanceContext";
import {
  Stack,
  useRootNavigationState,
  useRouter,
} from "expo-router";
import { MessagesProvider } from "../context/MessagesContext";

import { StatusBar } from "expo-status-bar";

import {
  useEffect,
  useRef,
} from "react";

import {
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";

import FontAwesome from "@expo/vector-icons/FontAwesome";

import {
  SessionProvider,
  useSession,
} from "../context/SessionContext";

function AppNavigation() {
  const router = useRouter();

  const navigationState =
    useRootNavigationState();

  const { isLoggedIn, isLoading } = useSession();

  const initialized = useRef(false);

  useEffect(() => {
    if (isLoading || !navigationState?.key) {
      return;
    }

    if (!isLoggedIn) {
      initialized.current = false;
      return;
    }

    if (!initialized.current) {
      initialized.current = true;

      router.replace("/chat-list");
    }
  }, [
    isLoading,
    isLoggedIn,
    navigationState?.key,
    router,
  ]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <FontAwesome
          name="telegram"
          size={115}
          color="#2AABEE"
        />

        <ActivityIndicator
          size="large"
          color="#2AABEE"
          style={styles.loader}
        />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />

      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: {
            backgroundColor: "#FFFFFF",
          },
        }}
      >
        <Stack.Protected guard={!isLoggedIn}>
          <Stack.Screen name="index" />
          <Stack.Screen name="phone-number" />
          <Stack.Screen name="verification" />
        </Stack.Protected>

        <Stack.Protected guard={isLoggedIn}>
          <Stack.Screen name="chat-list" />
          <Stack.Screen name="global-search" />
          <Stack.Screen name="contacts" />
          <Stack.Screen name="new-message" />
          <Stack.Screen name="private-chat" />
          <Stack.Screen name="contact-profile" />
          <Stack.Screen name="shared-media" />
          <Stack.Screen name="media-viewer" />
          <Stack.Screen name="group-chat" />
          <Stack.Screen name="group-info" />
          <Stack.Screen name="channel-feed" />
          <Stack.Screen name="channel-info" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="chat-appearance" />
          <Stack.Screen name="select-members" />
          <Stack.Screen name="group-details" />
<Stack.Screen name="create-channel" />
        </Stack.Protected>

      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <MessagesProvider><AppearanceProvider><AppNavigation /></AppearanceProvider></MessagesProvider>
    </SessionProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  loader: {
    marginTop: 25,
  },
});
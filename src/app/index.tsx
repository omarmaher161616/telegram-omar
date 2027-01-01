import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter } from "expo-router";
import React from "react";

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  ScrollView,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

export default function WelcomeScreen() {
  const router = useRouter();

  const { width, height } = useWindowDimensions();

  const logoSize = Math.min(width * 0.4, 165);

  const startMessaging = () => {
    router.push("/phone-number");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>

          {/* Welcome content */}
          <View style={styles.mainContent}>

            {/* Telegram Logo */}
            <View
              style={[
                styles.logoContainer,
                {
                  marginBottom: height * 0.035,
                },
              ]}
            >
              <FontAwesome
                name="telegram"
                size={logoSize}
                color="#2AABEE"
              />
            </View>

            {/* Application Name */}
            <Text style={styles.appName}>
              Telegram
            </Text>

            {/* Introduction */}
            <Text style={styles.description}>
              The world's{" "}
              <Text style={styles.highlight}>
                fastest
              </Text>
              {" "}messaging app.
              {"\n"}
              It is{" "}
              <Text style={styles.highlight}>
                free
              </Text>
              {" "}and{" "}
              <Text style={styles.highlight}>
                secure
              </Text>
              .
            </Text>

            {/* Page indicators */}
            <View style={styles.indicators}>
              {Array.from({ length: 6 }).map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === 0 && styles.activeDot,
                  ]}
                />
              ))}
            </View>

          </View>

          {/* Start Button */}
          <View style={styles.bottomSection}>
            <Pressable
              onPress={startMessaging}
              accessibilityRole="button"
              accessibilityLabel="Start Messaging"
              android_ripple={{
                color: "#168AC5",
              }}
              style={({ pressed }) => [
                styles.startButton,
                pressed && styles.pressedButton,
              ]}
            >
              <Text style={styles.buttonText}>
                Start Messaging
              </Text>
            </Pressable>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  scrollContent: {
    flexGrow: 1,
  },

  container: {
    flex: 1,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: 28,
  },

  mainContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 45,
    paddingBottom: 45,
  },

  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
  },

  appName: {
    fontSize: 30,
    fontWeight: "600",
    color: "#222222",
    letterSpacing: 0.2,
    marginBottom: 14,
  },

  description: {
    fontSize: 17,
    color: "#7D858C",
    textAlign: "center",
    lineHeight: 25,
  },

  highlight: {
    fontWeight: "600",
    color: "#626B73",
  },

  indicators: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 32,
    gap: 7,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#DCE2E6",
  },

  activeDot: {
    backgroundColor: "#2AABEE",
  },

  bottomSection: {
    width: "100%",
    paddingBottom: 32,
  },

  startButton: {
    height: 54,
    backgroundColor: "#2AABEE",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  pressedButton: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});
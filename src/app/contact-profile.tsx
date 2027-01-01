import Ionicons from "@expo/vector-icons/Ionicons";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import { StatusBar } from "expo-status-bar";

import React, {
  useEffect,
  useState,
} from "react";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import { contactData } from "../data/contactData";

import { profileData } from "../data/profileData";

import {
  useSession,
} from "../context/SessionContext";

interface InformationRowProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  description: string;
}

function InformationRow({
  icon,
  title,
  description,
}: InformationRowProps) {
  return (
    <View style={styles.infoRow}>

      <View style={styles.infoIcon}>
        <Ionicons
          name={icon}
          size={24}
          color="#82919C"
        />
      </View>

      <View style={styles.infoContent}>

        <Text selectable style={styles.infoTitle}>
          {title}
        </Text>

        <Text style={styles.infoDescription}>
          {description}
        </Text>

      </View>
    </View>
  );
}

export default function ContactProfileScreen() {
  const router = useRouter();

  const { phoneNumber } = useSession();

  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  const contact = contactData.find(
    (item) => item.id === id
  );

  const profile = profileData[id];

  const [notifications, setNotifications] =
    useState(true);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  // Separate settings for every user and contact
  const notificationKey =
    "@omar_notifications_" +
    phoneNumber +
    "_" +
    id;

  // Load saved notification preference
  useEffect(() => {
    let active = true;

    const loadNotifications = async () => {
      setLoading(true);
      setError("");

      try {
        const savedValue =
          await AsyncStorage.getItem(
            notificationKey
          );

        if (active) {
          setNotifications(
            savedValue === null
              ? !contact?.isMuted
              : savedValue === "true"
          );
        }
      } catch {
        if (active) {
          setError(
            "Unable to load notification settings."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadNotifications();

    return () => {
      active = false;
    };
  }, [notificationKey, contact?.isMuted]);

  // Save notification preference
  const updateNotifications = async (
    value: boolean
  ) => {
    if (loading || saving) {
      return;
    }

    const previousValue = notifications;

    setNotifications(value);
    setSaving(true);
    setError("");

    try {
      await AsyncStorage.setItem(
        notificationKey,
        String(value)
      );
    } catch {
      setNotifications(previousValue);

      setError(
        "Unable to save notification settings."
      );
    } finally {
      setSaving(false);
    }
  };

  // Back to previous screen
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/chat-list");
    }
  };

  // Return to conversation
  const openConversation = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({
        pathname: "/private-chat",
        params: { id },
      });
    }
  };

  // Open shared media
  const openSharedMedia = () => {
    router.push({
      pathname: "/shared-media",
      params: { id },
    });
  };

  // Handle missing contact
  if (!contact) {
    return (
      <SafeAreaView style={styles.notFound}>

        <Ionicons
          name="person-outline"
          size={70}
          color="#A8B8C4"
        />

        <Text style={styles.notFoundTitle}>
          Contact not found
        </Text>

        <Pressable
          onPress={handleBack}
          style={styles.backLink}
        >
          <Text style={styles.backLinkText}>
            Go Back
          </Text>
        </Pressable>

      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top"]}
    >
      <StatusBar style="light" />

      {/* Navigation header */}
      <View style={styles.header}>

        <Pressable
          onPress={handleBack}
          style={styles.headerButton}
          hitSlop={10}
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#FFFFFF"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Profile
        </Text>

      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* Profile section */}
        <View style={styles.profileSection}>

          <View style={styles.avatarContainer}>

            <View
              style={[
                styles.avatar,
                {
                  backgroundColor:
                    contact.avatarColor,
                },
              ]}
            >
              <Text style={styles.avatarText}>
                {contact.initials}
              </Text>
            </View>

            {contact.isOnline && (
              <View style={styles.onlineDot} />
            )}

          </View>

          <Text style={styles.contactName}>
            {contact.name}
          </Text>

          <Text style={styles.contactStatus}>
            {contact.status}
          </Text>

          {/* Floating message button */}
          <Pressable
            onPress={openConversation}
            accessibilityLabel="Open conversation"
            style={({ pressed }) => [
              styles.messageButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Ionicons
              name="chatbubble"
              size={26}
              color="#2AABEE"
            />
          </Pressable>

        </View>

        {/* Personal information */}
        <View style={styles.informationSection}>

          <Text style={styles.sectionTitle}>
            Info
          </Text>

          <InformationRow
            icon="call-outline"
            title={profile?.phone ?? "Hidden"}
            description="Mobile"
          />

          <InformationRow
            icon="at-outline"
            title={contact.username}
            description="Username"
          />

          <InformationRow
            icon="information-circle-outline"
            title={profile?.bio ?? "No bio available"}
            description="Bio"
          />

        </View>

        {/* Notification settings */}
        <View style={styles.settingsSection}>

          <View style={styles.notificationRow}>

            <View style={styles.infoIcon}>
              <Ionicons
                name={
                  notifications
                    ? "notifications-outline"
                    : "notifications-off-outline"
                }
                size={25}
                color={
                  notifications
                    ? "#2AABEE"
                    : "#82919C"
                }
              />
            </View>

            <View style={styles.notificationContent}>

              <Text style={styles.settingTitle}>
                Notifications
              </Text>

              <Text style={styles.infoDescription}>
                {notifications ? "On" : "Off"}
              </Text>

            </View>

            {loading ? (
              <ActivityIndicator
                size="small"
                color="#2AABEE"
              />
            ) : (
              <Switch
                value={notifications}
                onValueChange={
                  updateNotifications
                }
                disabled={saving}
                trackColor={{
                  false: "#D2DAE0",
                  true: "#9ED6F5",
                }}
                thumbColor={
                  notifications
                    ? "#2AABEE"
                    : "#FFFFFF"
                }
                ios_backgroundColor="#D2DAE0"
              />
            )}

          </View>

          {error !== "" && (
            <Text style={styles.errorText}>
              {error}
            </Text>
          )}

        </View>

        {/* Shared media */}
        <View style={styles.mediaSection}>

          <Pressable
            onPress={openSharedMedia}
            style={({ pressed }) => [
              styles.actionRow,
              pressed && styles.rowPressed,
            ]}
          >
            <View style={styles.infoIcon}>
              <Ionicons
                name="images-outline"
                size={25}
                color="#82919C"
              />
            </View>

            <View style={styles.actionContent}>
              <Text style={styles.settingTitle}>
                Shared Media
              </Text>

              <Text style={styles.infoDescription}>
                Media, files and links
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color="#A4B1BA"
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={openConversation}
            style={({ pressed }) => [
              styles.actionRow,
              pressed && styles.rowPressed,
            ]}
          >
            <View style={styles.infoIcon}>
              <Ionicons
                name="chatbubble-outline"
                size={24}
                color="#2AABEE"
              />
            </View>

            <View style={styles.actionContent}>
              <Text style={styles.sendMessageText}>
                Send Message
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color="#A4B1BA"
            />
          </Pressable>

        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#517DA2",
  },

  header: {
    height: 56,
    backgroundColor: "#517DA2",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
  },

  headerButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 13,
  },

  scrollView: {
    flex: 1,
    backgroundColor: "#EFF3F6",
  },

  scrollContent: {
    paddingBottom: 45,
  },

  profileSection: {
    backgroundColor: "#517DA2",
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 36,
    position: "relative",
    zIndex: 2,
  },

  avatarContainer: {
    position: "relative",
    marginBottom: 17,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.3)",
  },

  avatarText: {
    color: "#FFFFFF",
    fontSize: 40,
    fontWeight: "600",
  },

  onlineDot: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#53D27C",
    borderWidth: 3,
    borderColor: "#517DA2",
    right: 5,
    bottom: 5,
  },

  contactName: {
    fontSize: 25,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
    paddingHorizontal: 20,
  },

  contactStatus: {
    fontSize: 15,
    color: "#D4E7F5",
    marginTop: 7,
  },

  messageButton: {
    position: "absolute",
    right: 22,
    bottom: -28,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,

    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.17,
    shadowRadius: 5,
  },

  buttonPressed: {
    transform: [{ scale: 0.94 }],
    backgroundColor: "#EAF6FD",
  },

  informationSection: {
    backgroundColor: "#FFFFFF",
    paddingTop: 27,
    paddingBottom: 5,
    marginBottom: 9,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#388BBF",
    paddingHorizontal: 21,
    paddingVertical: 10,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 17,
    minHeight: 72,
  },

  infoIcon: {
    width: 42,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  infoContent: {
    flex: 1,
    paddingVertical: 15,
    paddingRight: 18,
    borderBottomWidth: 0.6,
    borderBottomColor: "#E6EBEF",
  },

  infoTitle: {
    fontSize: 16,
    color: "#202B33",
    lineHeight: 23,
  },

  infoDescription: {
    fontSize: 14,
    color: "#89949E",
    marginTop: 4,
  },

  settingsSection: {
    backgroundColor: "#FFFFFF",
    marginBottom: 9,
  },

  notificationRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 75,
    paddingLeft: 17,
    paddingRight: 20,
  },

  notificationContent: {
    flex: 1,
  },

  settingTitle: {
    fontSize: 17,
    fontWeight: "500",
    color: "#202B33",
  },

  errorText: {
    fontSize: 13,
    color: "#E05252",
    paddingHorizontal: 20,
    paddingBottom: 15,
  },

  mediaSection: {
    backgroundColor: "#FFFFFF",
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 72,
    paddingLeft: 17,
    paddingRight: 20,
  },

  actionContent: {
    flex: 1,
  },

  rowPressed: {
    backgroundColor: "#EDF5FA",
  },

  divider: {
    height: 0.6,
    backgroundColor: "#E6EBEF",
    marginLeft: 72,
  },

  sendMessageText: {
    fontSize: 17,
    fontWeight: "500",
    color: "#2AABEE",
  },

  notFound: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },

  notFoundTitle: {
    fontSize: 21,
    fontWeight: "600",
    color: "#283843",
    marginTop: 18,
  },

  backLink: {
    padding: 18,
  },

  backLinkText: {
    color: "#2AABEE",
    fontSize: 17,
    fontWeight: "600",
  },
});
import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useEffect, useState } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from "../context/SessionContext";

interface SideMenuProps {
  visible: boolean;
  onClose: () => void;
  onContacts: () => void;
  onSettings: () => void;
  onNewMessage: () => void;
}

interface MenuItemProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  onPress: () => void;
  danger?: boolean;
  disabled?: boolean;
}

function MenuItem({
  icon, title, onPress, danger = false, disabled = false,
}: MenuItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuItem,
        pressed && styles.itemPressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons name={icon} size={24} color={danger ? "#D83E42" : "#788791"} />
      <Text style={[styles.menuText, danger && styles.danger]}>{title}</Text>
    </Pressable>
  );
}

export default function SideMenu({
  visible, onClose, onContacts, onSettings, onNewMessage,
}: SideMenuProps) {
  const { phoneNumber, logout } = useSession();
  const [busy, setBusy] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    if (visible) setLogoutError("");
  }, [visible]);

  const closeMenu = () => {
    if (!busy) onClose();
  };

  const handleLogout = async () => {
    if (busy) return;
    setBusy(true);
    setLogoutError("");
    try {
      // The protected navigator removes the entire chat screen on success.
      await logout();
      onClose();
    } catch {
      setBusy(false);
      setLogoutError("Unable to log out. Please try again.");
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={closeMenu}
    >
      <View style={styles.overlay}>
        <View style={styles.drawer}>
          <SafeAreaView edges={["top"]} style={styles.profileSection}>
            <View style={styles.profileHeader}>
              <View style={styles.profileAvatar}>
                <Text style={styles.profileInitials}>OH</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu"
                onPress={closeMenu}
                disabled={busy}
                hitSlop={12}
              >
                <Ionicons name="close" size={25} color="#FFFFFF" />
              </Pressable>
            </View>
            <Text style={styles.profileName}>Omar Al-Hatto</Text>
            <Text style={styles.profilePhone}>{phoneNumber}</Text>
          </SafeAreaView>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.menuSection}>
              <MenuItem icon="chatbubbles-outline" title="Chats"
                onPress={onClose} disabled={busy} />
              <MenuItem icon="create-outline" title="New Message"
                onPress={onNewMessage} disabled={busy} />
              <MenuItem icon="people-outline" title="Contacts"
                onPress={onContacts} disabled={busy} />
              <View style={styles.separator} />
              <MenuItem icon="settings-outline" title="Settings"
                onPress={onSettings} disabled={busy} />
              <View style={styles.separator} />
              <MenuItem
                icon="log-out-outline"
                title={busy ? "Logging out..." : "Log Out"}
                onPress={handleLogout}
                danger
                disabled={busy}
              />
              {logoutError !== "" && (
                <Text accessibilityRole="alert" style={styles.error}>
                  {logoutError}
                </Text>
              )}
            </View>
          </ScrollView>
        </View>
        <Pressable
          accessibilityLabel="Close menu"
          style={styles.outsideArea}
          onPress={closeMenu}
          disabled={busy}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  drawer: {
    width: "82%",
    maxWidth: 325,
    backgroundColor: "#FFFFFF",
    height: "100%",
  },
  outsideArea: { flex: 1 },
  profileSection: {
    backgroundColor: "#517DA2",
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  profileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingTop: 24,
    marginBottom: 17,
  },
  profileAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#F1A34B",
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitials: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "600",
  },
  profileName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 5,
  },
  profilePhone: { fontSize: 14, color: "#D2E5F4", writingDirection: "ltr" },
  menuSection: { paddingVertical: 10 },
  menuItem: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 23,
    gap: 26,
  },
  itemPressed: { backgroundColor: "#EFF3F6" },
  menuText: { fontSize: 16, fontWeight: "500", color: "#28343D" },
  separator: { height: 1, backgroundColor: "#E7ECF0", marginVertical: 8 },
  danger: { color: "#D83E42" },
  disabled: { opacity: 0.55 },
  error: { color: "#D83E42", paddingHorizontal: 23, paddingVertical: 8 },
});

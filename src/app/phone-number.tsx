import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { countries, Country } from "../data/countries";

export default function PhoneNumberScreen() {
  const router = useRouter();

  const [selectedCountry, setSelectedCountry] =
    useState<Country>(countries[0]);

  const [phone, setPhone] = useState("");

  const [modalVisible, setModalVisible] =
    useState(false);

  const [searchText, setSearchText] =
    useState("");

  const [error, setError] = useState("");

  const [focused, setFocused] = useState(false);

  // Return to welcome screen
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  // Search countries
  const filteredCountries = countries.filter(
    (country) =>
      country.name
        .toLowerCase()
        .includes(searchText.trim().toLowerCase()) ||
      country.dialCode.includes(searchText.trim())
  );

  // Select country
  const chooseCountry = (country: Country) => {
    setSelectedCountry(country);
    setPhone("");
    setError("");
    setSearchText("");
    setModalVisible(false);
  };

  // Close country selector
  const closeSelector = () => {
    setModalVisible(false);
    setSearchText("");
  };

  // Handle phone input
  const updatePhone = (value: string) => {
    const numbersOnly = value.replace(/[^0-9]/g, "");

    setPhone(numbersOnly);
    setError("");
  };

  // Validate and continue
  const handleContinue = () => {
    Keyboard.dismiss();

    if (phone.length === 0) {
      setError("Please enter your phone number.");
      return;
    }

    if (phone.length !== selectedCountry.digits) {
      setError(
        `Enter a ${selectedCountry.digits}-digit phone number.`
      );
      return;
    }

    const completeNumber =
      `${selectedCountry.dialCode} ${phone}`;

    router.push({
      pathname: "/verification",
      params: {
        phoneNumber: completeNumber,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#242424"
          />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === "ios" ? "padding" : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          <View style={styles.container}>

            {/* Phone illustration */}
            <View style={styles.iconContainer}>
              <Ionicons
                name="phone-portrait-outline"
                size={52}
                color="#2AABEE"
              />

              <View style={styles.iconBadge}>
                <Ionicons
                  name="paper-plane"
                  size={18}
                  color="#FFFFFF"
                />
              </View>
            </View>

            {/* Title */}
            <Text style={styles.title}>
              Your phone number
            </Text>

            <Text style={styles.description}>
              Please confirm your country code
              {"\n"}
              and enter your phone number.
            </Text>

            {/* Country selector */}
            <Pressable
              style={styles.countrySelector}
              onPress={() => {
                Keyboard.dismiss();
                setModalVisible(true);
              }}
            >
              <Text style={styles.floatingLabel}>
                Country
              </Text>

              <Text style={styles.countryFlag}>
                {selectedCountry.flag}
              </Text>

              <Text
                style={styles.countryName}
                numberOfLines={1}
              >
                {selectedCountry.name}
              </Text>

              <Ionicons
                name="chevron-down"
                size={20}
                color="#8B959E"
              />
            </Pressable>

            {/* Phone number field */}
            <View
              style={[
                styles.phoneContainer,
                focused && styles.focusedInput,
                error !== "" && styles.errorInput,
              ]}
            >
              <Text
                style={[
                  styles.floatingLabel,
                  focused && styles.activeLabel,
                  error !== "" && styles.errorLabel,
                ]}
              >
                Phone number
              </Text>

              <Text style={styles.dialCode}>
                {selectedCountry.dialCode}
              </Text>

              <View style={styles.divider} />

              <TextInput
                style={styles.phoneInput}
                placeholder="Phone number"
                placeholderTextColor="#A4ACB4"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={updatePhone}
                maxLength={selectedCountry.digits}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                selectionColor="#2AABEE"
                returnKeyType="done"
                onSubmitEditing={handleContinue}
              />

              {phone.length > 0 && (
                <Pressable
                  hitSlop={10}
                  onPress={() => {
                    setPhone("");
                    setError("");
                  }}
                >
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color="#A4ACB4"
                  />
                </Pressable>
              )}
            </View>

            {/* Error message */}
            {error !== "" && (
              <Text style={styles.errorText}>
                {error}
              </Text>
            )}

            {/* Privacy note */}
            <View style={styles.privacyContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={16}
                color="#8B959E"
              />

              <Text style={styles.privacyText}>
                Demo sign-in. No SMS will be sent.
              </Text>
            </View>

            {/* Continue button */}
            <Pressable
              onPress={handleContinue}
              style={({ pressed }) => [
                styles.continueButton,
                pressed && styles.pressedButton,
              ]}
            >
              <Text style={styles.continueText}>
                Continue
              </Text>

              <Ionicons
                name="arrow-forward"
                size={22}
                color="#FFFFFF"
              />
            </Pressable>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Country selection modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        onRequestClose={closeSelector}
      >
        <SafeAreaView style={styles.modalContainer}>

          <View style={styles.modalHeader}>
            <Pressable
              onPress={closeSelector}
              hitSlop={12}
            >
              <Ionicons
                name="arrow-back"
                size={25}
                color="#FFFFFF"
              />
            </Pressable>

            <Text style={styles.modalTitle}>
              Choose a country
            </Text>
          </View>

          {/* Search field */}
          <View style={styles.searchContainer}>
            <Ionicons
              name="search-outline"
              size={21}
              color="#89949E"
            />

            <TextInput
              placeholder="Search country or code"
              placeholderTextColor="#89949E"
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
              autoCorrect={false}
            />

            {searchText.length > 0 && (
              <Pressable
                onPress={() => setSearchText("")}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color="#89949E"
                />
              </Pressable>
            )}
          </View>

          {/* Countries list */}
          <FlatList
            data={filteredCountries}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => chooseCountry(item)}
                style={({ pressed }) => [
                  styles.countryRow,
                  pressed && styles.countryPressed,
                  selectedCountry.id === item.id &&
                    styles.selectedRow,
                ]}
              >
                <Text style={styles.listFlag}>
                  {item.flag}
                </Text>

                <Text style={styles.listCountryName}>
                  {item.name}
                </Text>

                {selectedCountry.id === item.id && (
                  <Ionicons
                    name="checkmark"
                    size={22}
                    color="#2AABEE"
                  />
                )}

                <Text style={styles.listDialCode}>
                  {item.dialCode}
                </Text>
              </Pressable>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="search-outline"
                  size={50}
                  color="#B7C0C8"
                />

                <Text style={styles.emptyText}>
                  No countries found
                </Text>
              </View>
            }
          />

        </SafeAreaView>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: {
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 16,
  },

  backButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
  },

  container: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    paddingHorizontal: 26,
    paddingTop: 35,
    paddingBottom: 40,
  },

  iconContainer: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "#EAF7FE",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 24,
  },

  iconBadge: {
    position: "absolute",
    bottom: 1,
    right: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#2AABEE",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 25,
    fontWeight: "600",
    color: "#222222",
    textAlign: "center",
    marginBottom: 12,
  },

  description: {
    fontSize: 16,
    color: "#7D858C",
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 38,
  },

  countrySelector: {
    height: 60,
    borderWidth: 1.4,
    borderColor: "#D9DFE5",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 22,
  },

  floatingLabel: {
    position: "absolute",
    top: -10,
    left: 13,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 5,
    fontSize: 13,
    color: "#8B959E",
  },

  countryFlag: {
    fontSize: 23,
    marginRight: 12,
  },

  countryName: {
    flex: 1,
    fontSize: 17,
    color: "#222222",
  },

  phoneContainer: {
    height: 60,
    borderWidth: 1.4,
    borderColor: "#D9DFE5",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },

  focusedInput: {
    borderColor: "#2AABEE",
    borderWidth: 2,
  },

  activeLabel: {
    color: "#2AABEE",
  },

  dialCode: {
    fontSize: 18,
    color: "#222222",
    fontWeight: "500",
  },

  divider: {
    width: 1,
    height: 25,
    backgroundColor: "#D9DFE5",
    marginHorizontal: 14,
  },

  phoneInput: {
    flex: 1,
    height: "100%",
    fontSize: 18,
    color: "#222222",
    letterSpacing: 1,
  },

  errorInput: {
    borderColor: "#E54B4B",
  },

  errorLabel: {
    color: "#E54B4B",
  },

  errorText: {
    color: "#E54B4B",
    fontSize: 13,
    marginTop: 8,
    marginLeft: 5,
  },

  privacyContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 22,
    marginBottom: 28,
  },

  privacyText: {
    fontSize: 13,
    color: "#8B959E",
  },

  continueButton: {
    height: 54,
    backgroundColor: "#2AABEE",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  continueText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },

  pressedButton: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  modalContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  modalHeader: {
    height: 60,
    backgroundColor: "#517DA2",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    gap: 24,
  },

  modalTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
  },

  searchContainer: {
    margin: 14,
    backgroundColor: "#F0F3F6",
    borderRadius: 24,
    height: 48,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#222222",
    height: "100%",
  },

  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 62,
    paddingHorizontal: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E7EBEF",
    gap: 12,
  },

  countryPressed: {
    backgroundColor: "#F2F5F8",
  },

  selectedRow: {
    backgroundColor: "#EFF8FE",
  },

  listFlag: {
    fontSize: 25,
  },

  listCountryName: {
    flex: 1,
    fontSize: 17,
    color: "#222222",
  },

  listDialCode: {
    fontSize: 16,
    color: "#2AABEE",
  },

  emptyContainer: {
    alignItems: "center",
    marginTop: 90,
    gap: 15,
  },

  emptyText: {
    fontSize: 17,
    color: "#89949E",
  },
});
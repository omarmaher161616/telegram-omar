import Ionicons from "@expo/vector-icons/Ionicons";
import { useSession } from "../context/SessionContext";

import {
    useLocalSearchParams,
    useRouter,
} from "expo-router";

import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ActivityIndicator,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

const DEMO_CODE = "54321";
const CODE_LENGTH = 5;
const RESEND_TIME = 30;

export default function VerificationScreen() {
  const router = useRouter();
  const { login } = useSession();

  const { phoneNumber } = useLocalSearchParams<{
    phoneNumber: string;
  }>();

  const inputRef = useRef<TextInput>(null);

  const [code, setCode] = useState("");

  const [error, setError] = useState("");

  const [timer, setTimer] = useState(RESEND_TIME);

  const [loading, setLoading] = useState(false);

  const [focused, setFocused] = useState(false);

  const [resent, setResent] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (timer <= 0) {
      return;
    }

    const timeout = setTimeout(() => {
      setTimer((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [timer]);

  // Stack.Protected opens the chat list once login saves the session.
  useEffect(() => {
    if (code.length !== CODE_LENGTH) return;

    Keyboard.dismiss();
    setLoading(true);
    let active = true;

    const timeout = setTimeout(async () => {
      const fail = (message: string) => {
        if (!active) return;
        setError(message);
        setCode("");
        setLoading(false);
      };

      if (code !== DEMO_CODE) {
        fail("Incorrect code. Please try again.");
        return;
      }

      if (typeof phoneNumber !== "string" || !phoneNumber.trim()) {
        fail("Use Edit phone number to enter your number.");
        return;
      }

      try {
        await login(phoneNumber.trim());
      } catch {
        fail("Unable to save your session. Please try again.");
      }
    }, 700);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [code, phoneNumber, login]);

  // Focus again after incorrect code
  useEffect(() => {
    if (error && !loading) {
      inputRef.current?.focus();
    }
  }, [error, loading]);

  // Update verification code
  const handleCodeChange = (value: string) => {
    if (loading) {
      return;
    }

    const numericValue = value
      .replace(/[^0-9]/g, "")
      .slice(0, CODE_LENGTH);

    setCode(numericValue);

    setError("");

    setResent(false);
  };

  // Return to phone number screen
  const editPhoneNumber = () => {
    if (loading) {
      return;
    }

    Keyboard.dismiss();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/phone-number");
    }
  };

  // Simulate sending another code
  const resendCode = () => {
    if (timer > 0 || loading) {
      return;
    }

    setTimer(RESEND_TIME);

    setCode("");

    setError("");

    setResent(true);

    inputRef.current?.focus();
  };

  // Format countdown
  const formattedTime = `00:${String(timer).padStart(
    2,
    "0"
  )}`;

  return (
    <SafeAreaView style={styles.safeArea}>

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={editPhoneNumber}
          disabled={loading}
          hitSlop={12}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#222222"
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

            {/* Verification illustration */}
            <View style={styles.illustration}>

              <View style={styles.iconBackground}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={53}
                  color="#2AABEE"
                />
              </View>

              <View style={styles.securityBadge}>
                <Ionicons
                  name="lock-closed"
                  size={19}
                  color="#FFFFFF"
                />
              </View>

            </View>

            {/* Phone number */}
            <View style={styles.phoneRow}>
              <Text style={styles.phoneNumber}>
                {phoneNumber || "Phone number"}
              </Text>

              <Pressable
                onPress={editPhoneNumber}
                disabled={loading}
                hitSlop={12}
              >
                <Ionicons
                  name="pencil-outline"
                  size={21}
                  color="#2AABEE"
                />
              </Pressable>
            </View>

            {/* Description */}
            <Text style={styles.description}>
              Enter the 5-digit verification code
              {"\n"}
              to continue to Telegram.
            </Text>

            {/* Verification code boxes */}
            <Pressable
              style={styles.codeContainer}
              onPress={() => inputRef.current?.focus()}
            >
              {Array.from({
                length: CODE_LENGTH,
              }).map((_, index) => {

                const isActive =
                  focused &&
                  code.length === index &&
                  !error;

                const isFilled =
                  index < code.length;

                return (
                  <View
                    key={index}
                    style={[
                      styles.codeBox,
                      isFilled && styles.filledBox,
                      isActive && styles.activeBox,
                      error !== "" && styles.errorBox,
                    ]}
                  >
                    <Text style={styles.codeDigit}>
                      {code[index] || ""}
                    </Text>

                    {isActive && (
                      <View style={styles.cursor} />
                    )}
                  </View>
                );
              })}

              <TextInput
                ref={inputRef}
                value={code}
                onChangeText={handleCodeChange}
                style={styles.hiddenInput}
                keyboardType="number-pad"
                maxLength={CODE_LENGTH}
                autoFocus
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                caretHidden
                editable={!loading}
                selection={{
                  start: code.length,
                  end: code.length,
                }}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                accessibilityLabel="Verification code"
              />
            </Pressable>

            {/* Verification status */}
            <View style={styles.statusContainer}>

              {loading && (
                <View style={styles.loadingRow}>
                  <ActivityIndicator
                    size="small"
                    color="#2AABEE"
                  />

                  <Text style={styles.loadingText}>
                    Verifying code...
                  </Text>
                </View>
              )}

              {error !== "" && !loading && (
                <View style={styles.errorRow}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color="#E74C3C"
                  />

                  <Text style={styles.errorText}>
                    {error}
                  </Text>
                </View>
              )}

              {resent && !loading && !error && (
                <View style={styles.successRow}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={18}
                    color="#28A66A"
                  />

                  <Text style={styles.successText}>
                    Demo code resent successfully.
                  </Text>
                </View>
              )}

            </View>

            {/* Resend code */}
            <View style={styles.resendContainer}>
              <Text style={styles.resendQuestion}>
                Didn't receive the code?
              </Text>

              {timer > 0 ? (
                <View style={styles.timerRow}>
                  <Ionicons
                    name="time-outline"
                    size={17}
                    color="#8B959E"
                  />

                  <Text style={styles.timerText}>
                    Resend code in{" "}
                    <Text style={styles.timerValue}>
                      {formattedTime}
                    </Text>
                  </Text>
                </View>
              ) : (
                <Pressable
                  onPress={resendCode}
                  disabled={loading}
                  style={styles.resendButton}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={19}
                    color="#2AABEE"
                  />

                  <Text style={styles.resendText}>
                    Resend Code
                  </Text>
                </Pressable>
              )}
            </View>

            {/* Edit phone number */}
            <Pressable
              onPress={editPhoneNumber}
              disabled={loading}
              style={styles.editButton}
            >
              <Text style={styles.editText}>
                Edit phone number
              </Text>
            </Pressable>

            {/* Demo information */}
            <View style={styles.demoContainer}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color="#78909C"
              />

              <Text style={styles.demoText}>
                This is a simulated verification.
              </Text>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    justifyContent: "center",
    alignItems: "center",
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
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 35,
  },

  illustration: {
    width: 100,
    height: 100,
    marginBottom: 26,
  },

  iconBackground: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#EAF7FE",
    justifyContent: "center",
    alignItems: "center",
  },

  securityBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 37,
    height: 37,
    borderRadius: 19,
    backgroundColor: "#2AABEE",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 14,
  },

  phoneNumber: {
    fontSize: 24,
    fontWeight: "600",
    color: "#222222",
    letterSpacing: 0.5,
  },

  description: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    color: "#7D858C",
    marginBottom: 34,
  },

  codeContainer: {
    width: "100%",
    maxWidth: 320,
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    position: "relative",
  },

  codeBox: {
    flex: 1,
    maxWidth: 54,
    height: 64,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: "#DCE2E8",
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },

  activeBox: {
    borderWidth: 2,
    borderColor: "#2AABEE",
    backgroundColor: "#FFFFFF",
  },

  filledBox: {
    borderColor: "#2AABEE",
    backgroundColor: "#EFF9FF",
  },

  errorBox: {
    borderColor: "#E74C3C",
    backgroundColor: "#FFF5F5",
  },

  codeDigit: {
    fontSize: 27,
    fontWeight: "600",
    color: "#222222",
  },

  cursor: {
    position: "absolute",
    height: 27,
    width: 2,
    backgroundColor: "#2AABEE",
    borderRadius: 2,
  },

  hiddenInput: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    opacity: 0.01,
    color: "transparent",
  },

  statusContainer: {
    minHeight: 58,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  loadingText: {
    fontSize: 14,
    color: "#2AABEE",
  },

  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  errorText: {
    fontSize: 14,
    color: "#E74C3C",
  },

  successRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  successText: {
    fontSize: 14,
    color: "#28A66A",
  },

  resendContainer: {
    alignItems: "center",
    marginTop: 8,
  },

  resendQuestion: {
    fontSize: 15,
    color: "#7D858C",
    marginBottom: 12,
  },

  timerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  timerText: {
    fontSize: 15,
    color: "#8B959E",
  },

  timerValue: {
    color: "#2AABEE",
    fontWeight: "600",
  },

  resendButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 5,
  },

  resendText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2AABEE",
  },

  editButton: {
    marginTop: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },

  editText: {
    color: "#2AABEE",
    fontSize: 16,
    fontWeight: "500",
  },

  demoContainer: {
    backgroundColor: "#F3F7FA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 7,
    marginTop: 32,
  },

  demoText: {
    flexShrink: 1,
    fontSize: 13,
    color: "#78909C",
  },
});

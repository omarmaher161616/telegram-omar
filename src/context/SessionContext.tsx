import AsyncStorage from "@react-native-async-storage/async-storage";

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";

const SESSION_KEY = "@omar_telegram_session";

interface SessionContextType {
  isLoggedIn: boolean;
  isLoading: boolean;
  phoneNumber: string;
  login: (phone: string) => Promise<void>;
  logout: () => Promise<void>;
}

const SessionContext =
  createContext<SessionContextType | undefined>(
    undefined
  );

export function SessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [phoneNumber, setPhoneNumber] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  // Restore saved session
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedPhone =
          await AsyncStorage.getItem(SESSION_KEY);

        if (savedPhone) {
          setPhoneNumber(savedPhone);
        }
      } catch (error) {
        console.log("Session loading failed", error);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Save login session
  const login = useCallback(async (phone: string) => {
    if (!phone.trim()) {
      throw new Error("Missing phone number");
    }

    await AsyncStorage.setItem(
      SESSION_KEY,
      phone
    );

    setPhoneNumber(phone);
  }, []);

  // Remove login session
  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(SESSION_KEY);

    setPhoneNumber("");
  }, []);

  return (
    <SessionContext.Provider
      value={{
        isLoggedIn: phoneNumber.length > 0,
        isLoading,
        phoneNumber,
        login,
        logout,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error(
      "useSession must be used inside SessionProvider"
    );
  }

  return context;
}
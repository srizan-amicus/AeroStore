import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import type { AuthContextValue, AuthUser } from "./auth.type";

const AUTH_STORAGE_KEY = "@aerostore/auth";

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Restore the saved session when the app starts.
  useEffect(() => {
    async function restoreSession() {
      try {
        const savedUser = await AsyncStorage.getItem(AUTH_STORAGE_KEY);

        if (savedUser) {
          const parsedUser: unknown = JSON.parse(savedUser);

          if (
            typeof parsedUser === "object" &&
            parsedUser !== null &&
            "email" in parsedUser &&
            typeof parsedUser.email === "string"
          ) {
            setUser({ email: parsedUser.email });
          }
        }
      } catch (error) {
        console.error("Failed to restore authentication:", error);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (!email.trim() || !password.trim()) {
      throw new Error("Email and password are required.");
    }

    const authenticatedUser: AuthUser = {
      email: email.trim().toLowerCase(),
    };

    await AsyncStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify(authenticatedUser),
    );

    setUser(authenticatedUser);
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

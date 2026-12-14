import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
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

import { COLORS } from "@/constants/theme";
import useAuth from "@/hooks/useAuth";

export default function LoginScreen() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin() {
    setError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setIsSubmitting(true);
      await login(trimmedEmail, password);
    } catch {
      setError("Unable to log in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandContainer}>
            <Text style={styles.brand}>AEROSTORE</Text>
            <Text style={styles.brandSubtitle}>ELEVATE YOUR EVERYDAY</Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.headingContainer}>
              <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
              <Text style={styles.heading}>Welcome back.</Text>
              <Text style={styles.description}>
                Sign in to continue your elevated shopping experience.
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>EMAIL ADDRESS</Text>

              <View style={styles.inputContainer}>
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color={COLORS.textSecondary}
                />

                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter your email"
                  placeholderTextColor={COLORS.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>PASSWORD</Text>

              <View style={styles.inputContainer}>
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={COLORS.textSecondary}
                />

                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor={COLORS.textSecondary}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                  style={styles.input}
                />

                <Pressable
                  onPress={() => setShowPassword((previous) => !previous)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={17}
                  color="#E58B8B"
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={handleLogin}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.loginButton,
                pressed && styles.loginButtonPressed,
                isSubmitting && styles.loginButtonDisabled,
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator color={COLORS.textOnAccent} />
              ) : (
                <>
                  <Text style={styles.loginButtonText}>SIGN IN</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={19}
                    color={COLORS.textOnAccent}
                  />
                </>
              )}
            </Pressable>

            <Text style={styles.footerNote}>
              Welcome to a more elevated experience.
            </Text>
          </View>

          <Text style={styles.copyright}>
            © 2026 AEROSTORE. ALL RIGHTS RESERVED.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardContainer: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: 26,
    paddingVertical: 28,
  },
  brandContainer: {
    alignItems: "center",
    marginTop: 24,
  },
  brand: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 6,
    color: COLORS.textPrimary,
  },
  brandSubtitle: {
    fontSize: 8,
    fontWeight: "600",
    letterSpacing: 2.5,
    color: COLORS.textSecondary,
    marginTop: 9,
  },
  formContainer: {
    width: "100%",
  },
  headingContainer: {
    marginBottom: 38,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  heading: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1,
    color: COLORS.textPrimary,
  },
  description: {
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.textSecondary,
    marginTop: 10,
  },
  inputGroup: {
    marginBottom: 22,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  inputContainer: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 13,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
    paddingVertical: 14,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: "#E58B8B",
  },
  loginButton: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: COLORS.accent,
    borderRadius: 13,
    marginTop: 8,
  },
  loginButtonPressed: {
    opacity: 0.85,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    color: COLORS.textOnAccent,
  },
  footerNote: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 25,
  },
  copyright: {
    fontSize: 8,
    fontWeight: "600",
    letterSpacing: 1.2,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});

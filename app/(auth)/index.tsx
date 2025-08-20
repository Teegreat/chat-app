import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { isClerkAPIResponseError, useSignIn, useSSO } from "@clerk/clerk-expo";
import { passkeys } from "@clerk/clerk-expo/passkeys";
import { ClerkAPIError } from "@clerk/types";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { Image, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

WebBrowser.maybeCompleteAuthSession();

export default function Index() {
  const { startSSOFlow } = useSSO();
  const { signIn, setActive } = useSignIn();
  const [errors, setErrors] = useState<ClerkAPIError[]>([]);
  const [isPasskeySupported, setIsPasskeySupported] = useState<boolean | null>(
    null
  );

  useEffect(() => {
    let mounted = true;
    try {
      const supported = passkeys.isSupported();
      if (mounted) setIsPasskeySupported(supported);
    } catch (e) {
      if (mounted) setIsPasskeySupported(false);
    }
    return () => {
      mounted = false;
    };
  }, []);

  const handleSignInWithGoogle = async () => {
    try {
      const redirectUrl = AuthSession.makeRedirectUri({
        scheme: "modernchatapp",
        path: "/oauth-native-callback",
      });
      const result = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl,
      });
      const { createdSessionId } = result;
      // console.log("SSO result:", result);
      if (createdSessionId) {
        console.log("Created session ID:", createdSessionId);
        setActive!({ session: createdSessionId });
      } else {
        console.warn("No session created. Result:", result);
      }
    } catch (error) {
      if (isClerkAPIResponseError(error)) {
        setErrors(error.errors);
        console.error("Clerk API error:", error.errors);
      } else {
        console.error("An unexpected error occurred: ", error);
      }
    }
  };

  const handleSignInWithPasskey = async () => {
    try {
      const signInAttempt = await signIn?.authenticateWithPasskey({
        flow: "discoverable",
      });

      if (signInAttempt?.status === "complete") {
        await setActive!({
          session: signInAttempt.createdSessionId,
        });
      } else {
        //  there is no session
        // check if user has passkey or any logic
      }
    } catch (error) {
      if (isClerkAPIResponseError(error)) {
        setErrors(error.errors);
      } else {
        console.error("An unexpected error occurred: ", error);
      }
    }
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
      }}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 16,
        }}
      >
        <View style={{ flex: 0.1 }} />
        <View
          style={{
            gap: 20,
            alignItems: "center",
          }}
        >
          <Image
            source={require("@/assets/images/logo.png")}
            style={{ width: 100, height: 100 }}
          />
          <Text
            style={{
              fontSize: 32,
              fontWeight: "bold",
            }}
          >
            Modern Chat App
          </Text>
          <Text>The best chat app in the world</Text>
          {errors.map((error) => (
            <Text key={error.code} style={{ color: "red" }}>
              {error.message}
            </Text>
          ))}
        </View>

        <View style={{ flex: 1 }} />

        {isPasskeySupported ? (
          <Button
            style={{
              marginBottom: 20,
            }}
            onPress={handleSignInWithPasskey}
          >
            Sign in with passkey
          </Button>
        ) : null}
        <Button
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            marginBottom: 20,
          }}
          onPress={handleSignInWithGoogle}
        >
          <Image
            source={require("@/assets/images/google-icon.png")}
            style={{ width: 20, height: 20 }}
          />
          <Text style={{ color: "black", fontWeight: "500" }}>
            {" "}
            Sign in with Google
          </Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}

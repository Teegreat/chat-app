import { IconSymbol } from "@/components/IconSymbol";
import { useUser } from "@clerk/clerk-expo";
import { Link, Redirect, Stack } from "expo-router";
import { Image } from "react-native";

export default function ChatLayout() {
  const { isSignedIn, user } = useUser();

  if (!isSignedIn) {
    return <Redirect href="/(auth)" />;
  }
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerLargeTitle: true,
          headerTitle: "Chat Rooms",
          headerTitleAlign: "center",
          headerLeft: () => (
            <Link href="/(chat)/profile">
              <Image
                source={{ uri: user?.imageUrl }}
                style={{ width: 32, height: 32, borderRadius: 16 }}
              />
            </Link>
          ),

          headerRight: () => (
            <Link href="/(chat)/new-room">
              <IconSymbol name="plus" size={24} />
            </Link>
          ),
        }}
      />

      <Stack.Screen
        name="profile"
        options={{
          presentation: "modal",
          headerTitle: "Profile",
        }}
      />

      <Stack.Screen
        name="new-room"
        options={{
          presentation: "modal",
          headerTitle: "New Chat Room",
        }}
      />

      <Stack.Screen
        name="[chat]"
       
      />

      <Stack.Screen
        name="settings/[chat]"
        options={{
          headerTitle: "Room Settings",
          presentation: "modal",
        }}
      />
    </Stack>
  );
}

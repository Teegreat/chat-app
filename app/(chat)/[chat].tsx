import { IconSymbol } from "@/components/IconSymbol";
import { Text } from "@/components/Text";
import { appwriteConfig, client, db } from "@/utils/appwrite";
import { Gray, Primary, Secondary } from "@/utils/colors";
import { ChatRoom, Message } from "@/utils/types";
import { useUser } from "@clerk/clerk-expo";
import { LegendList } from "@legendapp/list";
import { useHeaderHeight } from "@react-navigation/elements";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TextInput,
  View,
} from "react-native";
import { ID, Query } from "react-native-appwrite";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Chat() {
  const { chat: chatId } = useLocalSearchParams();

  const { user } = useUser();

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [messageContent, setMessageContent] = useState("");
  const [chatRoom, setChatRoom] = useState<ChatRoom | null>(null);

  const headerHeight = Platform.OS === "ios" ? useHeaderHeight() : 90;

  useEffect(() => {
    handleFirstLoad();
  }, []);

  // Add listener to automatically fetch and display messages sent

  useEffect(() => {
    const channel = `databases.${appwriteConfig.db}.collections.${appwriteConfig.col.chatrooms}.documents.${chatId}`;


     const unsubscribe = client.subscribe(channel, () => {
       getMessages();
     });

     return () => unsubscribe();
  }, [chatId]);

 



  const handleFirstLoad = async () => {
    try {
      await getMessages();
      await getChatRoom();
    } catch (error) {
      console.log(error);
    }
  };

  const getChatRoom = async () => {
    try {
      const data = await db.getDocument(
        appwriteConfig.db,
        appwriteConfig.col.chatrooms,
        chatId as string
      );
      setChatRoom(data as ChatRoom);
    } catch (error) {
      console.log(error);
    }
  };

  const getMessages = async () => {
    try {
      const { documents, total } = await db.listDocuments(
        appwriteConfig.db,
        appwriteConfig.col.messages,
        [
          Query.equal("chatRoomId", chatId as string),
          Query.orderAsc("$createdAt"),
          Query.limit(100),
        ]
      );
      setMessages(documents as Message[]);
    } catch (error) {}
  };

  const sendMessage = async () => {
    if (messageContent.trim() === "") return;
    try {
      const message = {
        content: messageContent,
        senderId: user?.id,
        senderName: user?.fullName,
        senderPhoto: user?.imageUrl,
        chatRoomId: chatId,
      };

      await db.createDocument(
        appwriteConfig.db,
        appwriteConfig.col.messages,
        ID.unique(),
        message
      );
      setMessageContent("");

      await db.updateDocument(
        appwriteConfig.db,
        appwriteConfig.col.chatrooms,
        chatId as string,
        { $updatedAt: new Date().toISOString() }
      );
    } catch (error) {}
  };

  if (!chatId) {
    return <Text>We couldn't find this chat room</Text>;
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: chatRoom?.title,
        }}
      />
      <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={headerHeight}
        >
          <LegendList
            data={messages}
            renderItem={({ item }) => {
              const isSender = item.senderId === user?.id;
              return (
                <View
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    flexDirection: "row",
                    gap: 6,
                    maxWidth: "80%",
                    alignSelf: isSender ? "flex-end" : "flex-start",
                  }}
                >
                  {!isSender && (
                    <Image
                      source={{ uri: item.senderPhoto }}
                      style={{ width: 30, height: 30, borderRadius: 15 }}
                    />
                  )}
                  <View
                    style={{
                      backgroundColor: isSender ? Primary : Secondary,
                      flex: 1,
                      padding: 10,
                      borderRadius: 10,
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: "bold",
                        marginBottom: 4,
                      }}
                    >
                      {item.senderName}
                    </Text>
                    <Text>{item.content}</Text>
                    <Text
                      style={{
                        fontSize: 10,
                        textAlign: "right",
                      }}
                    >
                      {new Date(item.$createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>
                </View>
              );
            }}
            keyExtractor={(item) => item.$id ?? "unknown"}
            contentContainerStyle={{ padding: 10 }}
            recycleItems={true}
            initialScrollIndex={messages.length - 1}
            alignItemsAtEnd
            maintainScrollAtEnd
            maintainScrollAtEndThreshold={0.5}
            maintainVisibleContentPosition
            estimatedItemSize={100}
          />

          <View
            style={{
              borderWidth: 1,
              borderColor: Gray,
              borderRadius: 20,
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 8,
              marginHorizontal: 10,
            }}
          >
            <TextInput
              placeholder="Message..."
              value={messageContent}
              onChangeText={setMessageContent}
              style={{
                minHeight: 40,
                color: "white",
                flexGrow: 1,
                flexShrink: 1,
                padding: 10,
              }}
              multiline
              placeholderTextColor={Gray}
            />
            <Pressable
              onPress={sendMessage}
              disabled={messageContent === ""}
              style={{
                width: 50,
                height: 50,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <IconSymbol
                name="paperplane"
                color={messageContent === "" ? Gray : Primary}
              />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

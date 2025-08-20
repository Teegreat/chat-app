import { IconSymbol } from "@/components/IconSymbol";
import { Text } from "@/components/Text";
import { appwriteConfig, db } from "@/utils/appwrite";
import { Gray } from "@/utils/colors";
import { ChatRoom } from "@/utils/types";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { Query } from "react-native-appwrite";

export default function Index() {
  const [refreshing, setRefreshing] = useState(false);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);

  useEffect(() => {
    fetchChatRooms();
  },[])

  const fetchChatRooms = async () => {
    try {
      const {documents, total} = await db.listDocuments(appwriteConfig.db, appwriteConfig.col.chatrooms, [Query.limit(100)])
      setChatRooms(documents as ChatRoom[]);
    } catch (error) {
      console.log(error)
    }
  }

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchChatRooms();
    } catch (error) {
      console.log(error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <FlatList
      data={chatRooms}
      keyExtractor={(item) => item.$id}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
      renderItem={({ item }) => (
        <Link
          href={{
            pathname: "/[chat]",
            params: { chat: item.$id },
          }}
        >
          <View
            style={{
              gap: 6,
              padding: 16,
              width: "100%",
              borderRadius: 16,
              alignItems: "center",
              flexDirection: "row",
              justifyContent: "space-between",
              backgroundColor: "#262626",
            }}
          >
            <ItemTitleAndDescription
              title={item.title}
              description={item.description}
            />
            <IconSymbol name="chevron.right" color={Gray} />
          </View>
        </Link>
      )}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, gap: 16 }}
    />
  );
}

function ItemTitle({ title }: { title: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Text style={{ fontSize: 17 }}>{title}</Text>
    </View>
  );
}

function ItemTitleAndDescription({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <View style={{ gap: 4 }}>
      <ItemTitle title={title} />
      <Text style={{ fontSize: 13, color: Gray }}>{description}</Text>
    </View>
  );
}

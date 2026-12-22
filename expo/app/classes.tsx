import { Stack, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { addClass } from "@/lib/attendance";
import { updateStore, useAttendance } from "@/lib/attendance-store";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function ClassesScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { store, ready, error } = useAttendance();
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");

  const create = () => {
    if (!name.trim()) return;
    if (updateStore((current) => addClass(current, name, subject))) {
      setName("");
      setSubject("");
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ title: "Sınıflar" }} />
      <FlatList
        className="bg-background"
        data={store.classes}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        ListHeaderComponent={
          <View style={readable} className="gap-stack px-margin pb-group pt-inset">
            <Text className="text-[13px] text-muted-foreground">Yeni sınıf</Text>
            <Input accessibilityLabel="Sınıf adı" placeholder="Sınıf adı, örn. 10-B" maxLength={60} value={name} onChangeText={setName} returnKeyType="next" />
            <Input accessibilityLabel="Ders" placeholder="Ders (isteğe bağlı)" maxLength={100} value={subject} onChangeText={setSubject} returnKeyType="done" onSubmitEditing={create} />
            <Button disabled={!ready || !!error || !name.trim()} className={cn((!ready || !!error || !name.trim()) && "opacity-50")} onPress={create}>
              Sınıf ekle
            </Button>
            {error ? (
              <Text accessibilityRole="alert" className="text-[15px] text-destructive">
                {error}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          ready ? (
            <Text style={readable} className="px-margin text-center text-[15px] text-muted-foreground">
              Eklediğiniz sınıflar burada listelenir.
            </Text>
          ) : undefined
        }
        renderItem={({ item, index }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${item.students.length} öğrenci`}
            onPress={() => router.push({ pathname: "/class/[id]", params: { id: item.id } })}
            className="px-margin active:bg-secondary"
          >
            <View style={readable} className={cn("min-h-[64px] flex-row items-center gap-item py-item", index < store.classes.length - 1 && "border-b-hairline border-border")}>
              <View className="flex-1">
                <Text className="text-[17px] font-semibold">{item.name}</Text>
                <Text className="text-[13px] text-muted-foreground">{item.subject || "Genel sınıf"}</Text>
              </View>
              <Text className="text-[15px] text-muted-foreground">{item.students.length} öğrenci</Text>
              <SymbolView {...symbolProps("chevron.right")} size={20} tintColor={c.mutedForeground} />
            </View>
          </Pressable>
        )}
      />
    </KeyboardAvoidingView>
  );
}

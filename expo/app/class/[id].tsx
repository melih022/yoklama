import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { addStudent, removeClass, removeStudent } from "@/lib/attendance";
import { updateStore, useAttendance } from "@/lib/attendance-store";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function ClassScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const toast = useToast();
  const { store, ready, error } = useAttendance();
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const nameField = useRef<TextInputInstance>(null);
  const classroom = store.classes.find((item) => item.id === id);
  const students = classroom?.students ?? [];
  const locked = !ready || !!error;

  const add = () => {
    if (!classroom || !name.trim()) return;
    if (updateStore((current) => addStudent(current, classroom.id, name, number))) {
      setName("");
      setNumber("");
      nameField.current?.focus();
    }
  };

  const deleteStudent = (studentId: string, studentName: string) => {
    if (!classroom) return;
    const before = classroom.students;
    if (!updateStore((current) => removeStudent(current, classroom.id, studentId))) return;
    toast.show({
      message: `${studentName} silindi`,
      action: {
        label: "Geri al",
        onPress: () =>
          updateStore((current) => ({
            ...current,
            classes: current.classes.map((item) => (item.id === classroom.id ? { ...item, students: before } : item)),
          })),
      },
    });
  };

  const deleteClass = () => {
    if (!classroom) return;
    const sessions = store.sessions.filter((item) => item.classId === classroom.id);
    if (!updateStore((current) => removeClass(current, classroom.id))) return;
    router.back();
    toast.show({
      message: `${classroom.name} ve yoklamaları silindi`,
      action: {
        label: "Geri al",
        onPress: () =>
          updateStore((current) =>
            current.classes.some((item) => item.id === classroom.id)
              ? current
              : { ...current, classes: [...current.classes, classroom], sessions: [...current.sessions, ...sessions] },
          ),
      },
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ title: classroom?.name ?? "Sınıf" }} />
      {classroom && !locked ? <HeaderActions actions={[{ icon: "trash", label: "Sınıfı sil", onPress: deleteClass }]} /> : null}
      <FlatList
        className="bg-background"
        data={students}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        ListHeaderComponent={
          classroom ? (
            <View style={readable} className="gap-stack px-margin pb-group pt-inset">
              <Text className="text-[13px] text-muted-foreground">{classroom.subject || "Genel sınıf"} · yeni öğrenci</Text>
              <Input ref={nameField} accessibilityLabel="Ad soyad" placeholder="Ad soyad" maxLength={100} autoCapitalize="words" value={name} onChangeText={setName} returnKeyType="next" />
              <Input accessibilityLabel="Öğrenci numarası" placeholder="Öğrenci no (isteğe bağlı)" maxLength={30} value={number} onChangeText={setNumber} returnKeyType="done" onSubmitEditing={add} />
              <Button disabled={locked || !name.trim()} className={cn((locked || !name.trim()) && "opacity-50")} onPress={add}>
                Öğrenci ekle
              </Button>
              {error ? (
                <Text accessibilityRole="alert" className="text-[15px] text-destructive">
                  {error}
                </Text>
              ) : null}
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          ready ? (
            <Text style={readable} className="px-margin pt-inset text-center text-[15px] text-muted-foreground">
              {classroom ? "Eklediğiniz öğrenciler burada sıralanır." : "Bu sınıf artık yok."}
            </Text>
          ) : undefined
        }
        renderItem={({ item, index }) => (
          <View style={readable} className="px-margin">
            <View className={cn("min-h-[56px] flex-row items-center gap-stack", index < students.length - 1 && "border-b-hairline border-border")}>
              <Text className="w-[28px] text-[13px] text-muted-foreground">{index + 1}</Text>
              <View className="flex-1 py-stack">
                <Text className="text-[17px] font-semibold">{item.name}</Text>
                {item.number ? <Text className="text-[13px] text-muted-foreground">No {item.number}</Text> : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name} öğrencisini sil`}
                disabled={locked}
                onPress={() => deleteStudent(item.id, item.name)}
                className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control active:bg-secondary"
              >
                <SymbolView {...symbolProps("trash")} size={20} tintColor={c.mutedForeground} />
              </Pressable>
            </View>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}

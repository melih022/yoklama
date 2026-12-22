import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { counts, dateLabel, statusLabels, statusOrder } from "@/lib/attendance";
import { useAttendance } from "@/lib/attendance-store";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function HistoryScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { store, ready, error } = useAttendance();
  const [open, setOpen] = useState<string>();
  const sessions = [...store.sessions].sort((a, b) => b.date.localeCompare(a.date) || a.classId.localeCompare(b.classId));

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: "Geçmiş" }} />
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        extraData={open}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        ListHeaderComponent={
          error ? (
            <Text accessibilityRole="alert" style={readable} className="px-margin pt-inset text-[15px] text-destructive">
              {error}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          ready ? (
            <View style={readable} className="items-center gap-stack px-margin pt-pause">
              <Text className="text-center text-[22px] font-bold">Henüz yoklama yok</Text>
              <Text className="text-center text-[15px] text-muted-foreground">İşaretlediğiniz günler burada sıralanır.</Text>
              <Button className="mt-item" onPress={() => router.back()}>
                Yoklama al
              </Button>
            </View>
          ) : undefined
        }
        renderItem={({ item, index }) => {
          const classroom = store.classes.find((entry) => entry.id === item.classId);
          const ids = Object.keys(item.statuses);
          const total = counts(ids.map((id) => ({ id })), item.statuses);
          const unmarked = classroom ? classroom.students.filter((student) => !item.statuses[student.id]).length : 0;
          const expanded = open === item.id;
          return (
            <View style={readable} className="px-margin">
              <View className={cn(index < sessions.length - 1 && "border-b-hairline border-border")}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  accessibilityLabel={`${classroom?.name ?? "Silinen sınıf"}, ${dateLabel(item.date)}`}
                  onPress={() => setOpen(expanded ? undefined : item.id)}
                  className="min-h-[64px] justify-center py-item active:opacity-70"
                >
                  <View className="flex-row items-baseline gap-stack">
                    <Text className="text-[17px] font-semibold">{classroom?.name ?? "Silinen sınıf"}</Text>
                    <Text className="flex-1 text-[15px] text-muted-foreground">{dateLabel(item.date)}</Text>
                  </View>
                  <View className="mt-inline flex-row flex-wrap gap-item">
                    {statusOrder.map((status) =>
                      total[status] ? (
                        <Text key={status} className="text-[15px] font-semibold" style={{ color: c[status] }}>
                          {total[status]} {statusLabels[status]}
                        </Text>
                      ) : null,
                    )}
                    {unmarked ? <Text className="text-[15px] text-muted-foreground">{unmarked} işaretlenmedi</Text> : null}
                  </View>
                </Pressable>
                {expanded ? (
                  <View className="pb-item">
                    {ids.map((id) => {
                      const status = item.statuses[id];
                      return (
                        <View key={id} className="min-h-[32px] flex-row items-center justify-between gap-item">
                          <Text className="flex-1 text-[15px]">{classroom?.students.find((student) => student.id === id)?.name ?? "Silinen öğrenci"}</Text>
                          {status ? (
                            <Text className="text-[15px] font-semibold" style={{ color: c[status] }}>
                              {statusLabels[status]}
                            </Text>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

import { Stack, useIsFocused, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { memo, useCallback, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DateField, HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast, useToastClearance } from "@/components/ui/Toast";
import {
  counts,
  dateKey,
  dateLabel,
  findSession,
  markRemainingPresent,
  markStudent,
  parseDate,
  putStatuses,
  shiftDate,
  type Status,
  statusLabels,
  statusOrder,
  type Student,
  today,
} from "@/lib/attendance";
import { updateStore, useAttendance } from "@/lib/attendance-store";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const tabular = { fontVariant: ["tabular-nums" as const] };

export default function AttendanceScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const focused = useIsFocused();
  const toast = useToast();
  const { store, ready, error } = useAttendance();
  const [classId, setClassId] = useState<string>();
  const [date, setDate] = useState(today);
  const [barHeight, setBarHeight] = useState(0);

  const classroom = store.classes.find((item) => item.id === classId) ?? store.classes[0];
  const students = classroom?.students ?? [];
  const statuses = (classroom && findSession(store, classroom.id, date)?.statuses) || {};
  const summary = counts(students, statuses);
  const complete = students.length > 0 && summary.unmarked === 0;
  const activeId = classroom?.id;

  useToastClearance(Math.max(0, barHeight - insets.bottom));

  const mark = useCallback(
    (studentId: string, status: Status) => {
      if (!activeId) return;
      let finished = false;
      const saved = updateStore((current) => {
        const next = markStudent(current, activeId, date, studentId, status);
        const cls = next.classes.find((item) => item.id === activeId);
        finished = !!cls && counts(cls.students, findSession(next, activeId, date)?.statuses ?? {}).unmarked === 0;
        return next;
      });
      if (!saved) return;
      if (finished) success();
      else tick();
    },
    [activeId, date],
  );

  const markRest = () => {
    if (!classroom) return;
    const before = statuses;
    const left = summary.unmarked;
    if (!updateStore((current) => markRemainingPresent(current, classroom, date))) return;
    success();
    toast.show({
      message: `${left} öğrenci Var işaretlendi`,
      action: { label: "Geri al", onPress: () => updateStore((current) => putStatuses(current, classroom.id, date, before)) },
    });
  };

  const header = (
    <View>
      <View style={{ backgroundColor: c.cover }} className="px-margin pb-margin pt-stack">
        <View style={readable}>
          <Text accessibilityRole="header" className="text-[34px] font-bold leading-[40px]" style={{ color: c.coverForeground }}>
            {classroom?.name ?? "Yoklama"}
          </Text>
          <Text className="text-[15px]" style={{ color: c.coverMuted }}>
            {dateLabel(date)}
          </Text>
          <View className="mt-margin flex-row">
            {statusOrder.map((status) => (
              <View key={status} className="flex-1" accessible accessibilityLabel={`${statusLabels[status]}: ${summary[status]}`}>
                <Text className="text-[28px] font-bold leading-[34px]" style={[tabular, { color: c.coverForeground }]}>
                  {summary[status]}
                </Text>
                <Text className="text-[13px]" style={{ color: c.coverMuted }}>
                  {statusLabels[status]}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {store.classes.length > 1 ? (
        <FlatList
          horizontal
          data={store.classes}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-stack px-margin pt-inset"
          renderItem={({ item }) => {
            const selected = item.id === activeId;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${item.name} sınıfı`}
                onPress={() => setClassId(item.id)}
                className={cn("min-h-[44px] min-w-[44px] items-center justify-center rounded-control px-4 active:opacity-70", selected ? "bg-primary" : "bg-muted")}
              >
                <Text className={cn("text-[15px] font-semibold", selected && "text-primary-foreground")}>{item.name}</Text>
              </Pressable>
            );
          }}
        />
      ) : undefined}

      <View style={readable} className="px-margin pt-inset">
        <View className="flex-row items-center gap-stack">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Önceki gün"
            onPress={() => setDate(shiftDate(date, -1))}
            className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-muted active:opacity-70"
          >
            <SymbolView {...symbolProps("chevron.left")} size={22} tintColor={c.foreground} />
          </Pressable>
          <View className="flex-1">
            <DateField label="Tarih" value={parseDate(date)} onChange={(next) => setDate(dateKey(next))} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sonraki gün"
            onPress={() => setDate(shiftDate(date, 1))}
            className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-muted active:opacity-70"
          >
            <SymbolView {...symbolProps("chevron.right")} size={22} tintColor={c.foreground} />
          </Pressable>
        </View>
        {date !== today() ? (
          <Button variant="ghost" className="mt-stack self-start" onPress={() => setDate(today())}>
            Bugüne dön
          </Button>
        ) : null}
        {error ? (
          <Text accessibilityRole="alert" className="mt-item text-[15px] text-destructive">
            {error}
          </Text>
        ) : null}
      </View>
    </View>
  );

  const empty = !ready ? undefined : (
    <View style={readable} className="items-center gap-stack px-margin pt-pause">
      <Text className="text-center text-[22px] font-bold">{classroom ? "Bu sınıfta öğrenci yok" : "Henüz sınıf yok"}</Text>
      <Text className="text-center text-[15px] text-muted-foreground">
        {classroom ? "Öğrencileri ekleyince yoklama burada alınır." : "İlk sınıfınızı oluşturunca yoklama burada alınır."}
      </Text>
      <Button
        className="mt-item"
        onPress={() => (classroom ? router.push({ pathname: "/class/[id]", params: { id: classroom.id } }) : router.push("/classes"))}
      >
        {classroom ? "Öğrenci ekle" : "Sınıf oluştur"}
      </Button>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: "Yoklama",
          headerStyle: { backgroundColor: c.cover },
          headerTintColor: c.coverForeground,
          headerTitleStyle: { color: c.coverForeground },
        }}
      />
      <HeaderActions
        tint={c.coverForeground}
        actions={[
          { icon: "person.3", label: "Sınıflar", onPress: () => router.push("/classes") },
          { icon: "clock", label: "Geçmiş", onPress: () => router.push("/history") },
        ]}
      />
      {focused ? <StatusBar style="light" /> : null}
      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentContainerStyle={{ paddingBottom: students.length ? 16 : insets.bottom + 32 }}
        renderItem={({ item, index }) => (
          <StudentRow index={index} student={item} status={statuses[item.id]} last={index === students.length - 1} onMark={mark} />
        )}
      />
      {students.length > 0 ? (
        <View
          onLayout={(event) => setBarHeight(event.nativeEvent.layout.height)}
          className="bg-background px-margin pt-item"
          style={{ paddingBottom: insets.bottom + 12, borderTopWidth: hairline, borderTopColor: c.border }}
        >
          <View style={readable}>
            {complete ? (
              <View className="flex-row items-center gap-item">
                <View className="flex-1">
                  <Text className="text-[17px] font-semibold">Yoklama tamamlandı</Text>
                  <Text className="text-[13px] text-muted-foreground">Bu telefona kaydedildi</Text>
                </View>
                <Button variant="tinted" onPress={() => router.push("/history")}>
                  Geçmişi gör
                </Button>
              </View>
            ) : (
              <View className="gap-stack">
                <Text className="text-[13px] text-muted-foreground" style={tabular}>
                  {students.length - summary.unmarked} / {students.length} işaretlendi · her dokunuş kaydedilir
                </Text>
                <Button className="min-h-[52px]" disabled={!!error && !ready} onPress={markRest}>
                  Kalanları Var işaretle
                </Button>
              </View>
            )}
          </View>
        </View>
      ) : null}
    </View>
  );
}

type RowProps = { index: number; student: Student; status: Status | undefined; last: boolean; onMark: (id: string, status: Status) => void };

const StudentRow = memo(function StudentRow({ index, student, status, last, onMark }: RowProps) {
  const c = useThemeColors();
  return (
    <View style={readable} className="px-margin">
      <View className={cn("py-item", !last && "border-b-hairline border-border")}>
        <View className="flex-row items-baseline gap-stack">
          <Text className="w-[28px] text-[13px] text-muted-foreground" style={tabular}>
            {index + 1}
          </Text>
          <Text className="flex-1 text-[17px] font-semibold">{student.name}</Text>
          {student.number ? (
            <Text className="text-[13px] text-muted-foreground" style={tabular}>
              No {student.number}
            </Text>
          ) : null}
        </View>
        <View className="mt-stack flex-row gap-stack pl-[36px]" accessibilityRole="radiogroup" accessibilityLabel={`${student.name} yoklama durumu`}>
          {statusOrder.map((option) => {
            const selected = status === option;
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                aria-checked={selected}
                accessibilityLabel={`${student.name} ${statusLabels[option]}`}
                onPress={() => onMark(student.id, option)}
                className="min-h-[44px] flex-1 items-center justify-center rounded-control bg-muted active:opacity-70"
                style={selected ? { backgroundColor: c[option] } : undefined}
              >
                <Text className="text-[15px] font-semibold" style={selected ? { color: c.statusForeground } : undefined}>
                  {statusLabels[option]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
});

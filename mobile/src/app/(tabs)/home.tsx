import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BalanceCard } from "@/components/dashboard/BalanceCard";
import { FlowChart } from "@/components/dashboard/FlowChart";
import { InsightsRow } from "@/components/dashboard/InsightsRow";
import { SpendingChart } from "@/components/dashboard/SpendingChart";
import { useHeaderHeight, useHeaderScroll } from "@/components/AppHeader";
import { HomeSkeleton } from "@/components/Skeleton";
import { Reveal } from "@/components/Reveal";
import { monthLabel, useDashboard } from "@/lib/dashboard";
import { useScrollReveal } from "@/lib/scrollReveal";
import { useAuthStore } from "@/store/auth";
import { HOME_BG, look } from "@/components/dashboard/look";

function greeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Good Morning ☀️";
  if (h >= 12 && h < 18) return "Good Afternoon 🌤️";
  if (h >= 18 && h < 22) return "Good Evening 🌙";
  return "Good Night 🌙";
}

export default function Home() {
  const colors = look;
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const headerScroll = useHeaderScroll("home");
  const reveal = useScrollReveal();
  const user = useAuthStore((s) => s.user);
  const [month, setMonth] = useState("");
  const { data, insights, loading, refreshing, error, reload } =
    useDashboard(month);

  const firstName = user?.name?.split(" ")[0] ?? "";
  const activeMonth = month || data?.availableMonths[0] || "";

  return (
    <LinearGradient
      colors={HOME_BG}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <ScrollView
        scrollEventThrottle={16}
        onLayout={reveal.scrollProps.onLayout}
        onScroll={(e) => {
          headerScroll.onScroll(e);
          reveal.scrollProps.onScroll(e);
        }}
        contentContainerStyle={{
          paddingTop: headerHeight + 12,
          paddingBottom: insets.bottom + 120,
          paddingHorizontal: 20,
          gap: 18,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={reload}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Reveal index={0}>
          <View className="flex-row items-center justify-between">
            <View style={{ gap: 14, flex: 1 }}>
              <Text
                style={{ color: colors.muted, fontWeight: "700", fontSize: 17 }}
              >
                {greeting()}{" "}
                <Text style={{ color: colors.accent }}>{firstName}! 👋</Text>
              </Text>
              <Text
                style={{ color: colors.title, fontSize: 20, fontWeight: "800" }}
              >
                Your Overview
              </Text>
            </View>
          </View>
        </Reveal>

        {/* Month chips */}
        {data && (
          <Reveal index={1}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {data.availableMonths.map((m) => {
                const on = m === activeMonth;
                return (
                  <Pressable
                    key={m}
                    onPress={() => setMonth(m)}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor: "#0a0d1a",
                      borderWidth: 1,
                      borderColor: on ? "#a24cf7" : "rgba(255,255,255,0.08)",
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: "700",
                        fontSize: 13,
                        color: on ? "#fff" : "rgba(255,255,255,0.55)",
                      }}
                    >
                      {monthLabel(m)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Reveal>
        )}

        {loading && !data && <HomeSkeleton />}

        {error !== "" && (
          <View
            style={{
              padding: 14,
              borderRadius: 16,
              backgroundColor: "rgba(244,63,94,0.12)",
            }}
          >
            <Text style={{ color: "#f43f5e", fontWeight: "600" }}>{error}</Text>
            <Text style={{ color: colors.muted, marginTop: 2, fontSize: 12 }}>
              Pull down to try again.
            </Text>
          </View>
        )}

        {data && (
          <>
            <Reveal index={2}>
              <BalanceCard {...data.summary} />
            </Reveal>

            {insights.length > 0 && (
              <Reveal index={3} style={{ gap: 10 }}>
                <Text style={{ color: colors.title, fontWeight: "700" }}>
                  ✨ Smart Insights
                </Text>
                <InsightsRow insights={insights} />
              </Reveal>
            )}

            {data.pieChartData.length > 0 && (
              <Reveal index={4}>
                <SpendingChart
                  data={data.pieChartData}
                  playKey={reveal.playKey}
                />
              </Reveal>
            )}
            {data.trendData.length > 0 && (
              <Reveal index={5} onLayout={reveal.onTargetLayout}>
                <FlowChart
                  data={data.trendData}
                  play={reveal.revealed}
                  playKey={reveal.playKey}
                />
              </Reveal>
            )}
          </>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

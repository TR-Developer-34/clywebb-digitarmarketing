import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import type { Lang, MessageKey } from "@/lib/messages";
import { cn } from "@/lib/utils";

// Example account shown until the shared ClyWebb account is connected: Pro, 50 businesses a month, 1 km radar.
const EXAMPLE = { limit: 50, used: 12, radius: "1 km" } as const;

const BUSINESSES: { name: MessageKey; sector: MessageKey; need: MessageKey; score: number }[] = [
  { name: "cafe", sector: "food", need: "needSite", score: 92 },
  { name: "studio", sector: "local", need: "needVisibility", score: 87 },
  { name: "boutique", sector: "retail", need: "needGrowth", score: 79 },
];

const PLANS = [
  { name: "Free", price: 0, scans: 10, radius: "250 m" },
  { name: "Pro", price: 500, scans: 50, radius: "1 km" },
  { name: "Pro Plus", price: 1500, scans: 200, radius: "2 km" },
] as const;

const LANGS: Lang[] = ["tr", "en"];

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const { lang, setLang, t } = useI18n();
  const left = EXAMPLE.limit - EXAMPLE.used;
  const price = (value: number) => new Intl.NumberFormat(lang === "tr" ? "tr-TR" : "en-US").format(value);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={[readable, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 48 }]}
    >
      <View className="flex-row items-center justify-between px-margin">
        <Text className="text-[34px] font-bold leading-[41px] tracking-tight">{t("today")}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel={t("language")} className="flex-row rounded-control bg-muted p-inline">
          {LANGS.map((code) => (
            <Pressable
              key={code}
              accessibilityRole="radio"
              accessibilityState={{ selected: lang === code }}
              accessibilityLabel={code === "tr" ? "Türkçe" : "English"}
              onPress={() => setLang(code)}
              className={cn("min-h-[44px] min-w-[48px] items-center justify-center rounded-[8px] active:opacity-70", lang === code && "bg-primary")}
            >
              <Text className={cn("text-[13px] font-semibold", lang === code ? "text-primary-foreground" : "text-muted-foreground")}>
                {code.toUpperCase()}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View className="mt-group items-center px-margin">
        <View className="h-[232px] w-[232px] items-center justify-center rounded-full border-hairline border-primary/40">
          <View className="h-[176px] w-[176px] items-center justify-center rounded-full border-hairline border-primary/60 bg-primary/10">
            <Text className="text-[84px] font-bold leading-[98px] text-primary" style={{ fontVariant: ["tabular-nums"] }}>
              {left}
            </Text>
          </View>
        </View>
        <Text className="mt-item text-[17px] font-semibold">{t("rightsLeft")}</Text>
        <Text variant="caption" className="mt-inline text-[13px]" style={{ fontVariant: ["tabular-nums"] }}>
          {t("rightsUsed")}: {EXAMPLE.used} / {EXAMPLE.limit} · Pro · {EXAMPLE.radius} {t("radar")}
        </Text>
      </View>

      <Text className="mt-pause px-margin text-[22px] font-bold">{t("nearby")}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-item" contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
        {BUSINESSES.map((item) => (
          <View key={item.name} accessible className="w-[236px] rounded-card bg-card p-inset">
            <View className="flex-row items-baseline justify-between">
              <Text className="text-[34px] font-bold leading-[41px] text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                {item.score}
              </Text>
              <Text variant="caption" className="text-[13px]">{t("score")}</Text>
            </View>
            <Text className="mt-stack text-[17px] font-semibold" numberOfLines={1}>{t(item.name)}</Text>
            <Text variant="caption" className="mt-inline text-[13px]">{t(item.sector)}</Text>
            <Text className="mt-item text-[15px]">{t(item.need)}</Text>
          </View>
        ))}
      </ScrollView>

      <Text className="mt-group px-margin text-[22px] font-bold">{t("plans")}</Text>
      <View className="mt-item px-margin">
        {PLANS.map((plan, index) => (
          <View key={plan.name} accessible className={cn("min-h-[64px] flex-row items-center py-item", index > 0 && "border-t-hairline border-border")}>
            <View className="flex-1">
              <Text className="text-[17px] font-semibold">{plan.name}</Text>
              <Text variant="caption" className="mt-inline text-[13px]">
                {plan.scans} {t("monthlyBusinesses")} · {plan.radius} {t("radar")}
              </Text>
            </View>
            <Text className="text-[17px] font-semibold" style={{ fontVariant: ["tabular-nums"] }}>
              {plan.price === 0 ? t("free") : `₺${price(plan.price)} ${t("perMonth")}`}
            </Text>
          </View>
        ))}
      </View>

      <View className="mx-margin mt-group rounded-card bg-muted p-inset">
        <Text className="text-[13px] font-semibold text-primary">{t("example")}</Text>
        <Text variant="caption" className="mt-inline text-[13px]">{t("exampleNote")}</Text>
      </View>
    </ScrollView>
  );
}

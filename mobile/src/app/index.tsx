import { Redirect } from "expo-router";
import { useAuthStore } from "@/store/auth";
import { useOnboardingStore } from "@/store/onboarding";

// First launch -> Welcome. After that -> Login (auth gate comes with the login work).
export default function Index() {
  const seen = useOnboardingStore((s) => s.seen);
  const token = useAuthStore((s) => s.token);
  if (token) return <Redirect href="/home" />;
  // TEMP while designing the onboarding screens: always start at Welcome in dev builds.
  const showWelcome = __DEV__ || !seen;
  return <Redirect href={showWelcome ? "/welcome" : "/login"} />;
}

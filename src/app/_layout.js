import { View, Platform, useColorScheme } from "react-native";
import { Stack } from "expo-router";
import AuthGate from "../AuthGate";

// Lebar maksimum app di browser (mirip layar HP)
const MAX_W = 480;

function Frame({ children }) {
  const dark = useColorScheme() === "dark";

  // Di HP asli tidak ada pembungkus, tampilan tetap seperti biasa
  if (Platform.OS !== "web") return children;

  return (
    <View style={{ flex: 1, alignItems: "center", backgroundColor: dark ? "#020617" : "#e2e8f0" }}>
      <View
        style={{
          flex: 1,
          width: "100%",
          maxWidth: MAX_W,
          overflow: "hidden",
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: dark ? "#1e293b" : "#cbd5e1",
        }}
      >
        {children}
      </View>
    </View>
  );
}

export default function Layout() {
  return (
    <Frame>
      <AuthGate>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthGate>
    </Frame>
  );
}
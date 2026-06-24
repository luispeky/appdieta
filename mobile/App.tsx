import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StoreProvider, useStore } from "./lib/store";
import { colors } from "./lib/theme";
import DashboardScreen from "./screens/DashboardScreen";
import DiaryScreen from "./screens/DiaryScreen";
import FoodsScreen from "./screens/FoodsScreen";
import ProfileScreen from "./screens/ProfileScreen";
import WeightScreen from "./screens/WeightScreen";

const Tab = createBottomTabNavigator();

const ICONS: Record<string, { on: any; off: any }> = {
  Painel: { on: "home", off: "home-outline" },
  Diário: { on: "book", off: "book-outline" },
  Alimentos: { on: "nutrition", off: "nutrition-outline" },
  Peso: { on: "trending-up", off: "trending-up-outline" },
  Perfil: { on: "person", off: "person-outline" },
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.brandDark,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarIcon: ({ focused, color, size }) => {
          const set = ICONS[route.name] || { on: "ellipse", off: "ellipse-outline" };
          return <Ionicons name={focused ? set.on : set.off} size={size - 2} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Painel" component={DashboardScreen} />
      <Tab.Screen name="Diário" component={DiaryScreen} />
      <Tab.Screen name="Alimentos" component={FoodsScreen} />
      <Tab.Screen name="Peso" component={WeightScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { loaded } = useStore();
  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }
  return (
    <NavigationContainer>
      <Tabs />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

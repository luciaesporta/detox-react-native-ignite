import "@expo/metro-runtime" // this is for fast refresh on web w/o expo-router
import { LogBox } from "react-native"
import { registerRootComponent } from "expo"

import { App } from "@/app"

// Suppress LogBox warnings in dev builds — they overlay UI and block E2E tests
LogBox.ignoreAllLogs()

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App)

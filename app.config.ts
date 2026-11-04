import type { ConfigContext, ExpoConfig } from "expo/config";

const BRAND_COLOR = "#F25914";

const IS_PREVIEW = process.env.APP_VARIANT === "preview";

const APP_NAME = IS_PREVIEW ? "Fastic Preview" : "Fastic";

const ANDROID_PACKAGE = IS_PREVIEW ? "br.com.mmdev.fastic.preview" : "br.com.mmdev.fastic";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: APP_NAME,
  slug: "fastic",
  owner: "mmdev11",
  version: "2.1.0",
  orientation: "portrait",
  scheme: "fastic",
  platforms: ["android"],
  icon: "./assets/icon.png",
  android: {
    package: ANDROID_PACKAGE,
    adaptiveIcon: {
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundImage: "./assets/android-icon-background.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
      backgroundColor: BRAND_COLOR,
    },
  },
  plugins: [
    "expo-router",
    "expo-sqlite",
    "expo-font",
    "@lottiefiles/dotlottie-react-native/plugin",
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        imageWidth: 96,
        backgroundColor: BRAND_COLOR,
      },
    ],
    [
      "expo-notifications",
      {
        icon: "./assets/notification-icon.png",
        color: BRAND_COLOR,
      },
    ],
    [
      "expo-build-properties",
      {
        android: {
          compileSdkVersion: 36,
          targetSdkVersion: 35,
        },
      },
    ],
  ],
  extra: {
    router: {},
    eas: {
      projectId: "14aeb913-f6f1-4119-ac85-d8fb94c9a1da",
    },
  },
});

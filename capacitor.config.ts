import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.epistli",
  appName: "Epistli",
  webDir: "out",
  // When running live on a device during development, point to your local Next.js dev server.
  // Comment out this `server` block before building for production.
  // server: {
  //   url: "http://192.168.x.x:3000",
  //   cleartext: true,
  // },
  ios: {
    contentInset: "automatic",
  },
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
    },
  },
};

export default config;

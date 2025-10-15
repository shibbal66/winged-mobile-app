import { router } from "expo-router";
import React, { useEffect } from "react";
import { Image, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
const index = () => {
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      router.replace("/onboarding");
    }, 3000);
    return () => clearTimeout(timeoutId);
  }, []);
  return (
    <SafeAreaView style={styles.container}>
      <Image
        source={require("@/assets/images/splash-Logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
    </SafeAreaView>
  );
};

export default index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 200,
    height: 200,
  },
});

import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { AirGuardProvider } from '../context/AirGuardContext';
import { Colors } from '../constants/colors';

export default function RootLayout() {
  // Preload Ionicons font non-blockingly for any navigation internals
  useFonts(Ionicons.font);

  return (
    <SafeAreaProvider>
      <AirGuardProvider>
        <StatusBar style="dark" backgroundColor={Colors.mainBg} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.mainBg },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="details" />
        </Stack>
      </AirGuardProvider>
    </SafeAreaProvider>
  );
}

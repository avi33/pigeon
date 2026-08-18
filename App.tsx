import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider } from './src/context/AppContext';
import { AviaryScreen } from './src/screens/AviaryScreen';
import { SendScreen } from './src/screens/SendScreen';
import { MapScreen } from './src/screens/MapScreen';
import { FlockScreen } from './src/screens/FlockScreen';
import { colors } from './src/utils/theme';

import type { RootTabParamList } from './src/types';

const Tab = createBottomTabNavigator<RootTabParamList>();

// Tab bar icons using emoji (replace with a proper icon library later)
const TAB_ICONS: Record<keyof RootTabParamList, { active: string; inactive: string }> = {
  Aviary: { active: '🏠', inactive: '🏚️' },
  Send:   { active: '🕊️', inactive: '🕊️' },
  Map:    { active: '🗺️', inactive: '🗺️' },
  Flock:  { active: '🐦', inactive: '🐦' },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarIcon: ({ focused }) => {
                const icons = TAB_ICONS[route.name];
                return (
                  <Text style={styles.tabIcon}>
                    {focused ? icons.active : icons.inactive}
                  </Text>
                );
              },
              tabBarActiveTintColor: colors.seal,
              tabBarInactiveTintColor: colors.inkFaded,
              tabBarStyle: {
                backgroundColor: colors.parchment,
                borderTopColor: colors.divider,
                paddingTop: 4,
              },
              tabBarLabelStyle: {
                fontSize: 11,
                fontWeight: '600',
                letterSpacing: 0.3,
              },
            })}
          >
            <Tab.Screen name="Aviary" component={AviaryScreen} />
            <Tab.Screen name="Send" component={SendScreen} />
            <Tab.Screen name="Map" component={MapScreen} />
            <Tab.Screen name="Flock" component={FlockScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 22,
  },
});

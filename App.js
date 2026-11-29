import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import MatchmakingScreen from './src/screens/MatchmakingScreen';
import ChatRoomScreen from './src/screens/ChatRoomScreen';
import ResolutionScreen from './src/screens/ResolutionScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Matchmaking" component={MatchmakingScreen} />
          {/* Swipe-back disabled so the user can't escape an ongoing game. */}
          <Stack.Screen name="ChatRoom" component={ChatRoomScreen} options={{ gestureEnabled: false }} />
          <Stack.Screen name="Resolution" component={ResolutionScreen} options={{ gestureEnabled: false }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

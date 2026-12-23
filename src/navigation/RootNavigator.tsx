import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { RootStackParamList } from './types';

import AppTabs from './AppTabs';

import SessionDetailsScreen from '../screens/SessionDetailsScreen';
import BookSessionScreen from '../screens/BookSessionScreen';

const Stack =
  createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1B1464',
        },

        headerTintColor: '#FFFFFF',

        headerTitleStyle: {
          fontSize: 20,
          fontWeight: '700',
        },

        headerTitleAlign: 'center',

        contentStyle: {
          backgroundColor: '#F3F4F8',
        },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={AppTabs}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="SessionDetails"
        component={SessionDetailsScreen}
        options={{
          title: 'Session Details',
        }}
      />

      <Stack.Screen
        name="BookSession"
        component={BookSessionScreen}
        options={{
          title: 'Book Session',
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
}
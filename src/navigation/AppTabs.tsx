import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import type { AppTabParamList } from './types';

import SessionsScreen from '../screens/SessionsScreen';
import MyBookingsScreen from '../screens/MyBookingsScreen';
import ProfileScreen from '../screens/ProfileScreen';

import { useBookings } from '@/hooks/useBookings';

const Tab =
  createBottomTabNavigator<AppTabParamList>();

export default function AppTabs() {
  const { bookingCount } = useBookings();

  return (
    <Tab.Navigator
      initialRouteName="Sessions"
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

        tabBarActiveTintColor: '#1B1464',

        tabBarInactiveTintColor: '#64748B',

        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E4EA',
          paddingTop: 6,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Sessions"
        component={SessionsScreen}
        options={{
          title: 'Sessions',

          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="book-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',

          tabBarBadge:
            bookingCount > 0
              ? bookingCount
              : undefined,

          tabBarBadgeStyle: {
            backgroundColor: '#DC2626',
            color: '#FFFFFF',
            fontSize: 11,
            fontWeight: '700',
          },

          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="calendar-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',

          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import SearchingScreen from "../screens/SearchingScreen";
import RideTrackingScreen from "../screens/RideTrackingScreen";
import FullMapScreen from "../screens/FullMapScreen";
import ProfileScreen from "../screens/ProfileScreen";

export interface BookingDetails {
  pickupLocation: string;
  pickupDetails?: string;
  dropLocation: string;
  dropDetails?: string;
  vehicleType: string;
}

/**
 * Define the navigation routes and their params.
 * This does NOT change functionality — it only adds type safety.
 */
export type RootStackParamList = {
  Home: undefined;
  FullMap: undefined;
  Profile: undefined;
  Searching: {
    booking: BookingDetails;
  };
  RideTracking: {
    booking: BookingDetails;
    driver?: any;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator

        id="root-stack"
        initialRouteName="Home"

        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="FullMap" component={FullMapScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Searching" component={SearchingScreen} />
        <Stack.Screen name="RideTracking" component={RideTrackingScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
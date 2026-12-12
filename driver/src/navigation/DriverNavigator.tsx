import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import DriverHomeScreen from "../screens/DriverHomeScreen";
import ActiveRideScreen from "../screens/ActiveRideScreen";
import EarningsScreen from "../screens/EarningsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import { RideRequest } from "../components/IncomingRideModal";

export type DriverStackParamList = {
  DriverHome: undefined;
  ActiveRide: { ride: RideRequest };
  Earnings: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<DriverStackParamList>();

export default function DriverNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        id="driver-stack"
        initialRouteName="DriverHome"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="DriverHome" component={DriverHomeScreen} />
        <Stack.Screen name="ActiveRide" component={ActiveRideScreen} />
        <Stack.Screen name="Earnings" component={EarningsScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

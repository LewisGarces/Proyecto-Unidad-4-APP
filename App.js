import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import Login from "./assets/vistas/Login";
import Registro from "./assets/vistas/Registro";
import Home from "./assets/vistas/Home";
import Vengadores from "./assets/vistas/Vengadores";
import Guardianes from "./assets/vistas/Guardianes";
import Xmen from "./assets/vistas/Xmen";
import Usuarios from "./assets/vistas/Usuarios";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen 
          name="Login" 
          component={Login} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Registro" 
          component={Registro} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Home" 
          component={Home} 
          options={{ title: "Inicio" }}
        />
        <Stack.Screen 
          name="Vengadores" 
          component={Vengadores} 
          options={{ title: "Vengadores" }}
        />
        <Stack.Screen 
          name="Guardianes" 
          component={Guardianes} 
          options={{ title: "Guardianes de la galaxia" }}
        />
        <Stack.Screen 
          name="Xmen" 
          component={Xmen} 
          options={{ title: "X-men" }}
        />
        <Stack.Screen 
          name="Usuarios" 
          component={Usuarios} 
          options={{ title: "Administrador de Usuarios" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
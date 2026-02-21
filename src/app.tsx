import React, { useState } from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { EngineSetupScreen } from './screens/EngineSetupScreen';
import { ProjectImportScreen } from './screens/ProjectImportScreen';
import { BoardOverviewScreen } from './screens/BoardOverviewScreen';
import { AnalysisProgressScreen } from './screens/AnalysisProgressScreen';
import { IssuesListScreen } from './screens/IssuesListScreen';
import { IssueDetailScreen } from './screens/IssueDetailScreen';
import { colors } from './theme/colors';

const Stack = createNativeStackNavigator();

const AppContent = () => {
    const [isEngineReady, setIsEngineReady] = useState(false);

    if (!isEngineReady) {
        return <EngineSetupScreen onReady={() => setIsEngineReady(true)} />;
    }

    return (
        <Stack.Navigator
            initialRouteName="ProjectImport"
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'fade', // "150–250ms fades only"
            }}
        >
            <Stack.Screen name="ProjectImport" component={ProjectImportScreen} />
            <Stack.Screen name="BoardOverview" component={BoardOverviewScreen} />
            <Stack.Screen name="AnalysisProgress" component={AnalysisProgressScreen} />
            <Stack.Screen name="IssuesList" component={IssuesListScreen} />
            <Stack.Screen name="IssueDetail" component={IssueDetailScreen} />
        </Stack.Navigator>
    );
};

export const App = () => {
    return (
        <SafeAreaProvider>
            <StatusBar barStyle="light-content" backgroundColor={colors.background} />
            <NavigationContainer theme={DarkTheme}>
                <AppContent />
            </NavigationContainer>
        </SafeAreaProvider>
    );
};

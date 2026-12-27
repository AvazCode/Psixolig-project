// DEMO: questions and thresholds are placeholders, not validated.
// Everything runs on this device: nothing is stored or sent anywhere.

import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_TITLE, type Test } from './src/content';
import { DoctorPanel } from './src/DoctorPanel';
import { EXAMPLE_CASES, type PatientCase, type Review } from './src/logic';
import { HomeScreen, MyRequestsScreen, SpecialistsScreen } from './src/PatientScreens';
import { TestFlow, type Submission } from './src/TestFlow';
import { BOTTOM_INSET, COLORS, TOP_INSET } from './src/ui';

type Role = 'patient' | 'doctor';
type Tab = 'home' | 'specialists' | 'requests';

const ROLES: { id: Role; label: string }[] = [
  { id: 'patient', label: 'Bemor' },
  { id: 'doctor', label: 'Psixiatr' },
];

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'home', icon: '📝', label: 'Testlar' },
  { id: 'specialists', icon: '⭐', label: 'Mutaxassislar' },
  { id: 'requests', icon: '📨', label: 'Arizalarim' },
];

export default function App() {
  const [role, setRole] = useState<Role>('patient');
  const [tab, setTab] = useState<Tab>('home');
  const [activeTest, setActiveTest] = useState<Test | null>(null);
  const [cases, setCases] = useState<PatientCase[]>(EXAMPLE_CASES);

  const submitCase = (test: Test, submission: Submission) => {
    setCases([...cases, { ...submission, id: cases.length + 1, testId: test.id, isMine: true }]);
    setActiveTest(null);
    setTab('requests');
  };

  const saveReview = (caseId: number, review: Review) => {
    setCases(cases.map((item) => (item.id === caseId ? { ...item, review } : item)));
  };

  const renderPatient = () => {
    if (activeTest) {
      return (
        <TestFlow
          test={activeTest}
          onExit={() => setActiveTest(null)}
          onSubmit={(submission) => submitCase(activeTest, submission)}
        />
      );
    }
    if (tab === 'specialists') return <SpecialistsScreen />;
    if (tab === 'requests') {
      return <MyRequestsScreen cases={cases.filter((item) => item.isMine).reverse()} />;
    }
    return <HomeScreen onStart={setActiveTest} />;
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.brand}>{APP_TITLE} (DEMO)</Text>
        <View style={styles.roles}>
          {ROLES.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: role === item.id }}
              onPress={() => setRole(item.id)}
              style={[styles.role, role === item.id && styles.roleActive]}
            >
              <Text style={[styles.roleText, role === item.id && styles.roleTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {role === 'patient' ? renderPatient() : <DoctorPanel cases={cases} onReview={saveReview} />}

      {role === 'patient' && !activeTest && (
        <View style={styles.tabs}>
          {TABS.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === item.id }}
              onPress={() => setTab(item.id)}
              style={styles.tab}
            >
              <Text style={styles.tabIcon}>{item.icon}</Text>
              <Text style={[styles.tabText, tab === item.id && styles.tabTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: TOP_INSET,
    paddingBottom: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  brand: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  roles: { flexDirection: 'row', padding: 3, borderRadius: 12, backgroundColor: COLORS.background },
  role: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 10 },
  roleActive: { backgroundColor: COLORS.primary },
  roleText: { fontSize: 14, fontWeight: '600', color: COLORS.muted },
  roleTextActive: { color: COLORS.white },
  tabs: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingBottom: BOTTOM_INSET,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  tabIcon: { fontSize: 20 },
  tabText: { fontSize: 12, color: COLORS.muted },
  tabTextActive: { fontWeight: '700', color: COLORS.primary },
});

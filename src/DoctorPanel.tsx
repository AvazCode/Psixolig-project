import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { AdDraft } from './ads';
import { BACK_LEVEL, useBack } from './back';
import type { Test, Profile } from './content';
import { AdsSection } from './doctor/AdsSection';
import { BookingsSection } from './doctor/BookingsSection';
import { CasesSection } from './doctor/CasesSection';
import { ProfileSection } from './doctor/ProfileSection';
import { StatsSection } from './doctor/StatsSection';
import { TestsSection } from './doctor/TestsSection';
import type { Review } from './logic';
import type { SavedData } from './storage';
import { COLORS, PAGE_WIDTH, ui, useIsWide } from './ui';

export type DoctorActions = {
  saveReview: (caseId: number, review: Review) => void;
  saveTest: (test: Test) => void;
  deleteTest: (testId: string) => void;
  saveAd: (draft: AdDraft, adId: number | null) => void;
  toggleAd: (adId: number) => void;
  deleteAd: (adId: number) => void;
  saveProfile: (profile: Profile) => void;
  resetAll: () => void;
};

type SectionId = 'stats' | 'cases' | 'bookings' | 'tests' | 'ads' | 'profile';

export function DoctorPanel({ data, actions }: { data: SavedData; actions: DoctorActions }) {
  const isWide = useIsWide();
  const [sectionId, setSectionId] = useState<SectionId>('stats');
  // Changes on every menu press, so pressing the open section also leaves its editor.
  const [visit, setVisit] = useState(0);

  useBack(sectionId === 'stats' ? null : () => setSectionId('stats'), BACK_LEVEL.panel);

  const { cases, tests, ads, profile } = data;
  const bookings = data.bookings.filter((item) => item.doctorId === profile.id);
  const sections: { id: SectionId; label: string; count?: number }[] = [
    { id: 'stats', label: 'Statistika' },
    { id: 'cases', label: 'Arizalar', count: cases.filter((item) => !item.review).length },
    { id: 'bookings', label: 'Qabullar', count: bookings.length },
    { id: 'tests', label: "Test bo'limlari", count: tests.length },
    { id: 'ads', label: 'Reklama', count: ads.length },
    { id: 'profile', label: 'Profil' },
  ];

  const renderSection = () => {
    switch (sectionId) {
      case 'stats':
        return <StatsSection cases={cases} bookings={bookings} ads={ads} />;
      case 'cases':
        return <CasesSection cases={cases} onReview={actions.saveReview} />;
      case 'bookings':
        return <BookingsSection bookings={bookings} />;
      case 'tests':
        return (
          <TestsSection tests={tests} onSave={actions.saveTest} onDelete={actions.deleteTest} />
        );
      case 'ads':
        return (
          <AdsSection
            ads={ads}
            onSave={actions.saveAd}
            onToggle={actions.toggleAd}
            onDelete={actions.deleteAd}
          />
        );
      case 'profile':
        return (
          <ProfileSection
            profile={profile}
            onSave={actions.saveProfile}
            onReset={actions.resetAll}
          />
        );
    }
  };

  const menu = sections.map((item) => {
    const isActive = item.id === sectionId;
    return (
      <Pressable
        key={item.id}
        accessibilityRole="tab"
        aria-selected={isActive}
        accessibilityLabel={item.label}
        onPress={() => {
          setSectionId(item.id);
          setVisit(visit + 1);
        }}
        style={[styles.menuItem, isActive && styles.menuItemActive]}
      >
        <Text style={[styles.menuText, isActive && styles.menuTextActive]}>{item.label}</Text>
        {item.count !== undefined && <Text style={styles.count}>{item.count}</Text>}
      </Pressable>
    );
  });

  return (
    <View style={[ui.flex, isWide && styles.wide]}>
      {isWide ? (
        <View style={styles.sidebar}>{menu}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.strip}
          contentContainerStyle={styles.stripContent}
        >
          {menu}
        </ScrollView>
      )}
      <View key={`${sectionId}-${visit}`} style={ui.flex}>
        {renderSection()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wide: { flexDirection: 'row', width: '100%', maxWidth: PAGE_WIDTH, alignSelf: 'center' },
  sidebar: { width: 220, gap: 4, paddingTop: 20, paddingLeft: 20 },
  strip: {
    flexGrow: 0,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  stripContent: { gap: 4, padding: 8 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  menuItemActive: { backgroundColor: COLORS.primaryLight },
  menuText: { fontSize: 15, fontWeight: '600', color: COLORS.muted },
  menuTextActive: { color: COLORS.primary },
  count: { fontSize: 13, fontWeight: '600', color: COLORS.muted },
});

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_TITLE } from '../core/content';
import { BOTTOM_INSET, COLORS, PAGE_WIDTH, TOP_INSET, ui } from './ui';

export type Role = 'patient' | 'doctor';
export type Tab = 'home' | 'wellness' | 'specialists' | 'requests' | 'ai';

const ROLES: { id: Role; label: string }[] = [
  { id: 'patient', label: 'Bemor' },
  { id: 'doctor', label: 'Psixiatr' },
];

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Testlar' },
  { id: 'wellness', label: 'Foydali' },
  { id: 'specialists', label: 'Mutaxassislar' },
  { id: 'requests', label: 'Arizalarim' },
  { id: 'ai', label: "AI qo'shish" },
];

type TabsProps = { tab: Tab; onOpenTab: (tab: Tab) => void };

function TabButtons({ tab, onOpenTab, isInHeader }: TabsProps & { isInHeader: boolean }) {
  return TABS.map((item) => {
    const isActive = tab === item.id;
    return (
      <Pressable
        key={item.id}
        accessibilityRole="tab"
        aria-selected={isActive}
        onPress={() => onOpenTab(item.id)}
        style={[isInHeader ? styles.navItem : styles.tab, isActive && styles.tabActive]}
      >
        <Text
          numberOfLines={1}
          style={[
            styles.tabText,
            !isInHeader && styles.tabTextSmall,
            isActive && styles.tabTextActive,
          ]}
        >
          {item.label}
        </Text>
      </Pressable>
    );
  });
}

// The patient menu on phones; on wide screens it is part of the header.
export function BottomTabs(props: TabsProps) {
  return (
    <View style={styles.tabs}>
      <TabButtons {...props} isInHeader={false} />
    </View>
  );
}

type HeaderProps = TabsProps & {
  role: Role;
  hasTabs: boolean;
  onOpenHome: () => void;
  onChangeRole: (role: Role) => void;
};

export function Header({ role, hasTabs, onOpenHome, onChangeRole, ...tabsProps }: HeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerInner}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Bosh sahifa"
          onPress={onOpenHome}
          style={ui.shrink}
        >
          <Text style={styles.brand}>
            {APP_TITLE} <Text style={styles.brandDemo}>DEMO</Text>
          </Text>
        </Pressable>
        {hasTabs && (
          <View style={styles.nav}>
            <TabButtons {...tabsProps} isInHeader />
          </View>
        )}
        <View style={styles.roles}>
          {ROLES.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              aria-selected={role === item.id}
              onPress={() => onChangeRole(item.id)}
              style={[styles.role, role === item.id && styles.roleActive]}
            >
              <Text style={[styles.roleText, role === item.id && styles.roleTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: TOP_INSET,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    width: '100%',
    maxWidth: PAGE_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  brand: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  brandDemo: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  nav: { flexDirection: 'row', gap: 4 },
  navItem: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 10 },
  roles: { flexDirection: 'row', padding: 3, borderRadius: 12, backgroundColor: COLORS.background },
  role: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 9 },
  roleActive: { backgroundColor: COLORS.primary },
  roleText: { fontSize: 14, fontWeight: '600', color: COLORS.muted },
  roleTextActive: { color: COLORS.white },
  tabs: {
    flexDirection: 'row',
    gap: 2,
    paddingTop: 8,
    paddingHorizontal: 4,
    paddingBottom: BOTTOM_INSET,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  // As wide as its label needs: with equal widths the longest one does not fit on small phones.
  tab: {
    flexGrow: 1,
    flexShrink: 1,
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 2,
    borderRadius: 10,
  },
  tabActive: { backgroundColor: COLORS.primaryLight },
  tabText: { fontSize: 13, fontWeight: '600', color: COLORS.muted },
  tabTextSmall: { fontSize: 12 },
  tabTextActive: { color: COLORS.primary },
});

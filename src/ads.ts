export type AdPlacement = 'home' | 'specialists' | 'both';

export type Ad = {
  id: number;
  advertiser: string;
  specialty: string;
  city: string;
  phone: string;
  text: string;
  monthlyFee: number; // so'm
  placement: AdPlacement;
  isActive: boolean;
  views: number;
  clicks: number;
};

export type AdDraft = Omit<Ad, 'id' | 'isActive' | 'views' | 'clicks'>;

export const PLACEMENTS: { id: AdPlacement; label: string }[] = [
  { id: 'home', label: 'Bosh sahifa' },
  { id: 'specialists', label: 'Mutaxassislar' },
  { id: 'both', label: 'Ikkalasi' },
];

// Fictional advert, so the section is not empty at the start.
export const EXAMPLE_ADS: Ad[] = [
  {
    id: 1,
    advertiser: 'Demo psixologiya markazi',
    specialty: 'Psixoterapevt',
    city: 'Toshkent',
    phone: '',
    text: "Yakka tartibdagi va oilaviy psixoterapiya. Dastlabki suhbat onlayn o'tkaziladi.",
    monthlyFee: 500000,
    placement: 'specialists',
    isActive: true,
    views: 0,
    clicks: 0,
  },
];

export function getAdsFor(ads: Ad[], page: 'home' | 'specialists'): Ad[] {
  return ads.filter((ad) => ad.isActive && (ad.placement === page || ad.placement === 'both'));
}

export function getMonthlyIncome(ads: Ad[]): number {
  return ads.filter((ad) => ad.isActive).reduce((sum, ad) => sum + ad.monthlyFee, 0);
}

export function formatMoney(amount: number): string {
  return `${String(amount).replace(/\B(?=(\d{3})+$)/g, ' ')} so'm`;
}

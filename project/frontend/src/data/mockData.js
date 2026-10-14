export const mockReports = [
  {
    id: 'PR-1042',
    image: 'https://images.unsplash.com/photo-1594818379496-da1e345b0ded?w=400',
    location: 'MG Road, Thane',
    lat: 19.2183,
    lng: 72.9781,
    date: '2026-07-18',
    status: 'Pending',
    severity: 'Severe',
    confidence: 96
  },
  {
    id: 'PR-1041',
    image: 'https://images.unsplash.com/photo-1516910556293-fa3c8b912b95?w=400',
    location: 'Ghodbunder Road, Thane',
    lat: 19.2403,
    lng: 72.9781,
    date: '2026-07-16',
    status: 'Under Review',
    severity: 'Medium',
    confidence: 91
  },
  {
    id: 'PR-1039',
    image: 'https://images.unsplash.com/photo-1601058268499-e52658b8bb88?w=400',
    location: 'Eastern Express Highway',
    lat: 19.1943,
    lng: 72.9634,
    date: '2026-07-12',
    status: 'Fixed',
    severity: 'Small',
    confidence: 88
  },
  {
    id: 'PR-1035',
    image: 'https://images.unsplash.com/photo-1571847140471-1d7766e825ea?w=400',
    location: 'Vartak Nagar, Thane',
    lat: 19.2010,
    lng: 72.9635,
    date: '2026-07-08',
    status: 'Fixed',
    severity: 'Medium',
    confidence: 93
  },
  {
    id: 'PR-1030',
    image: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?w=400',
    location: 'Kolshet Road, Thane',
    lat: 19.2280,
    lng: 72.9720,
    date: '2026-07-02',
    status: 'Pending',
    severity: 'Severe',
    confidence: 97
  }
];

export const monthlyReports = [
  { month: 'Feb', reports: 32 },
  { month: 'Mar', reports: 41 },
  { month: 'Apr', reports: 38 },
  { month: 'May', reports: 55 },
  { month: 'Jun', reports: 62 },
  { month: 'Jul', reports: 47 }
];

export const severityDistribution = [
  { name: 'Small', value: 38, color: '#3A8F6D' },
  { name: 'Medium', value: 46, color: '#F4B324' },
  { name: 'Severe', value: 21, color: '#C33C3C' }
];

export const reportsByLocation = [
  { location: 'MG Road', reports: 24 },
  { location: 'Ghodbunder Rd', reports: 31 },
  { location: 'E. Express Hwy', reports: 19 },
  { location: 'Kolshet Rd', reports: 27 },
  { location: 'Vartak Nagar', reports: 14 }
];

export const dashboardStats = {
  total: 205,
  pending: 58,
  underReview: 34,
  fixed: 113
};

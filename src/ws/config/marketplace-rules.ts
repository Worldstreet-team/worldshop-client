const NAIRA = 100;

export const rules = {
  time: {
    zone: "Africa/Lagos",
  },
  money: {
    currency: "NGN",
    minorPerMajor: NAIRA,
  },
  location: {
    radiiKm: [5, 10, 25] as const,
    defaultRadius: null,
  },
  search: {
    debounceMs: 250,
    minChars: 2,
    pageSize: 24,
    maxSuggestions: 10,
    recentShown: 5,
    trendingShown: 5,
    recentStored: 8,
    maxSuggestionsPhone: 6,
    fastDeliveryDays: 4,
    listedWithinDays: [1, 7, 30] as const,
    spellMinLength: 4,
    spellMaxEdits: 1,
    relatedShown: 6,
    facetOptionsShown: 5,
    pricePresets: [
      [null, 10_000],
      [10_000, 50_000],
      [50_000, 200_000],
      [200_000, 1_000_000],
      [1_000_000, null],
    ] as const,
  },
  home: {
    heroAutoplayMs: 7000,
    minRailItems: 4,
    recentlyViewedMax: 12,
    carouselMax: 12,
    gridPage: 8,
    gridMax: 24,
    maxAppearances: 2,
    minBeforeRepeats: 4,
    nearRadiusKm: 50,
    newWithinDays: 7,
    topRatedMinAverage: 4,
    topRatedMinReviews: 2,
    ratingPriorWeight: 5,
    ratingPriorMean: 4,
    featuredSellers: 8,
    categoriesShown: 8,
  },
  card: {
    maxFacts: 3,
    maxFactsNarrow: 1,
    photosMax: 4,
  },
  hidden: {
    maxListings: 200,
    maxSellers: 50,
  },
  saved: {
    maxListings: 500,
    maxSearches: 50,
    retainSoldDays: 30,
  },
  offers: {
    validityHours: 48,
    payWindowHours: 24,
    quickPercent: [90, 85, 80] as const,
    refreshMs: 30_000,
    floorPercent: 50,
    perListing: 3,
    maxOpen: 5,
  },
  paymentRequest: {
    lockMinutes: 10,
    bankTransferMinutes: 30,
    pollSeconds: 60,
  },
  delivery: {
    typicalHandlingDays: 1,
  },
  trust: {
    goodFeedbackPercent: 90,
    fairFeedbackPercent: 75,
    newSellerFeedbackCount: 10,
  },
  media: {
    thumbQuality: 60,
    highPriorityCards: 2,
    eagerCards: 4,
  },
  three: {
    minDeviceMemoryGb: 4,
    minCores: 4,
    maxPixelRatio: 1.75,
    maxFps: 60,
  },
  orders: {
    sellerConfirmHours: 12,
    handlingDays: 2,
    deliveryReattempts: 2,
  },
  disputes: {
    sellerResponseHours: 48,
    opsSlaBusinessDays: 3,
    appealDays: 7,
    returnShipDays: 5,
  },
  reviews: {
    editDays: 7,
  },
  seller: {
    titleMax: 80,
    descriptionMax: 5_000,
    wasPriceMinDays: 7,
    photosMax: 12,
    photoMinPx: 600,
    photoMaxMb: 10,
    durationDays: 30,
    priceWarnAbovePercent: 30,
    priceWarnBelowPercentOfMedian: 40,
  },
  fees: {
    finalValuePercent: 5,
    paymentPercent: 1.5,
    minWithdrawalMinor: 1_000 * NAIRA,
  },
  limits: {
    l1CapMinor: 200_000 * NAIRA,
    l2CapMinor: 5_000_000 * NAIRA,
  },
  messaging: {
    maxChars: 1_000,
    maxPhotos: 3,
    photoMaxBytes: 1_000_000,
    newThreadsPerDay: 20,
  },
  listing: {
    specificsShown: 8,
    descriptionLines: 12,
    relatedRailMax: 12,
    reviewsShown: 5,
    reviewsStep: 10,
  },
  moderation: {
    reportReviewHours: 24,
    reportDetailsMax: 500,
    highRiskHours: 1,
  },
  admin: {
    reversalApprovalMinor: 100_000 * NAIRA,
    rationaleMin: 20,
  },
  demand: {
    watchersThreshold: 10,
  },
  tracking: {
    requiredAboveMinor: 20_000 * NAIRA,
  },
  notifications: {
    quietHours: { start: "22:00", end: "07:00" },
  },
  flags: {
    autoDecideDisputes: false,
    payOnDelivery: false,
    auctions: false,
    compare: true,
    priceHistory: true,
    alerts: true,
    promotions: true,
    bulkImport: true,
    analytics: true,
  },
  compare: {
    max: 4,
  },
  alerts: {
    checkEveryMs: 5 * 60_000,
  },
  promotions: {
    minRatePercent: 2,
    maxRatePercent: 15,
    suggestedRatePercent: 5,
  },
  bulkImport: {
    maxRows: 200,
    maxBytes: 1_000_000,
  },
  priceHistory: {
    days: 30,
  },
} as const;

export type MarketplaceRules = typeof rules;

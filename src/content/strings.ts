export const strings = {
  app: {
    name: 'Sri Lanka Information Center',
    nameSinhala: 'ශ්‍රී ලංකා තොරතුරු මධ්‍යස්ථානය',
    nameTamil: 'இலங்கை தகவல் நிலையம்',
    versionFooter: 'v1.0.0 · © 2026 Osmex',
  },
  common: {
    skip: 'Skip',
    continue: 'Continue',
    next: 'Next',
    getStarted: 'Get Started',
    backA11y: 'Go back',
    loading: 'Loading...',
    retry: 'Try Again',
    errorTitle: 'Something went wrong',
    errorMessage: 'An unexpected error occurred. Please try again.',
  },
  languageSelect: {
    // TODO(design): Sinhala word for "Language" is blank between the two middle dots in Page 1.
    labelLine1: 'Language ·          ·',
    labelLine2: 'மொழி',
    options: {
      en: 'English',
      si: 'සිංහල (Sinhala)',
      ta: 'தமிழ் (Tamil)',
    },
    footer: 'Independent information app. Always confirm with official government sources.',
  },
  onboarding: {
    page1Counter: '1 of 2',
    page1Title: 'Search in 3 simple steps',
    page1Subtitle: 'Describe your problem in Sinhala, Tamil or English.',
    page1Steps: [
      {
        stepNumber: 1,
        title: 'Type or speak your problem',
        description: 'Try “lost passport” or “birth certificate”.',
      },
      {
        stepNumber: 2,
        title: 'Pick the right result',
        description: 'Badges show if it is a Guide, a Form or a Gazette.',
      },
      {
        stepNumber: 3,
        title: 'Open the guide',
        description: 'See steps, required documents, fees and offices.',
      },
    ],
    page2Counter: '2 of 2',
    page2Title: 'Welcome to Sri Lanka Information Center',
    page2Footer: 'Independent information app. Always confirm with the official source.',
  },
  header: {
    welcome: 'Welcome',
    searchPlaceholder: 'What do you need help with?',
    languageBadge: {
      en: 'EN',
      si: 'SI',
      ta: 'TA',
    },
    avatarA11y: 'Profile placeholder',
    languagePillA11y: 'Selected language',
    notificationsA11y: 'Notifications',
    micA11y: 'Voice search',
    filterA11y: 'Filter options',
  },
  home: {
    lifeEventsTitle: 'Life Events & Problems',
    allGuides: 'All guides',
    citizenServicesTitle: 'Citizen Services (24 Categories)',
    seeAll: 'See all',
    emergencyTitle: 'Emergency Quick Access',
  },
  search: {
    filterLabel: 'Filter by Type & Language',
    filters: {
      all: 'All Types',
      guide: 'Guides',
      form: 'Forms (PDF)',
      gazette: 'Gazettes',
      // TODO(design): 5th chip is cut off on Page 6 starting with "En".
      languageEn: 'English',
    },
    recentSearchesTitle: 'Recent Searches',
    popularSearchesTitle: 'Popular Searches',
    resultsCountSuffix: 'results for',
    sourcePrefix: 'Source:',
    badges: {
      guide: 'GUIDE',
      form: 'FORM',
      gazette: 'GAZETTE',
    },
  },
  categories: {
    headerTitle: 'All 24 Service Categories',
    guidesSuffix: 'guides',
    popularServicesTitle: 'Popular Services',
  },
  saved: {
    // TODO(design): Saved tab screen design not provided in Stage 1.
    headerTitle: 'Saved',
  },
  more: {
    headerTitle: 'More',
    headerSubtitle: 'Tools, settings & official info · Sample data',
    segments: {
      en: 'English',
      si: 'සිංහල',
      ta: 'தமிழ்',
    },
    languageCaption: 'Changes the whole app instantly',
    libraryTitle: 'Library & Tools',
    officesTitle: 'Offices & Contacts',
    officesSubtitle: 'Map view · Near me',
    gazettesTitle: 'Gazettes, Acts & Regulations',
    gazettesSubtitle: 'Search by number, date or keyword',
    faqTitle: 'FAQ',
    emergencyTitle: 'Emergency Numbers',
    feedbackTitle: 'Leave Feedback',
    feedbackSubtitle: 'Let us know how you like the app!',
  },
  tabs: {
    home: 'Home',
    search: 'Search',
    categories: 'Categories',
    saved: 'Saved',
    more: 'More',
  },
} as const;

export type AppStrings = typeof strings;

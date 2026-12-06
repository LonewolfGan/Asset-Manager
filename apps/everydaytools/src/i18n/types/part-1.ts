export interface TranslationsPart1 {
  nav: {
    groups: Record<string, string>;
    links: Record<string, string>;
    searchPlaceholder: string;
    breadcrumb: {
      home: string; pdf: string; word: string; image: string;
      privacy: string; calculators: string; tools: string;
      textCode: string; excelSpreadsheets: string; documents: string;
    };
  };
  home: {
    title: string;
    subtitle: string;
    allTools: string;
    allToolsSubtitle: (n: number) => string;
    categories: Record<string, string>;
    toolCategory: Record<string, string>;
    sectionLabels: Record<string, string>;
    sectionDescriptions: Record<string, string>;
    toolCount: (n: number) => string;
    resultCount: (n: number) => string;
    resultsFor: string;
    noResults: (q: string) => string;
    clearSearch: string;
    recentlyUsed: string;
    pinned: string;
    trust: {
      heading: string;
      subheading: string;
      items: Array<{
        title: string;
        description: string;
      }>;
      ctaHeading: string;
      ctaSubheading: string;
      ctaButton: string;
    };
  };
  tools: Record<string, { title: string; description: string }>;
  ui: {
    dropzone: string;
    dropzoneHint: (accept: string, maxMb: number) => string;
    lightMode: string;
    darkMode: string;
    loading: string;
    fileExceedsSize: (filename: string, maxMb: number) => string;
    formatNotAccepted: (filename: string) => string;
    uploadAriaLabel: (label: string, formats: string, maxMb: number) => string;
    defaultUploadAriaLabel: (formats: string, maxMb: number) => string;
    note: string;
    removeFileAria: (filename: string) => string;
  };
  footer: {
    tagline: string;
    rights: string;
    privacyPolicy: string;
    termsOfService: string;
    cookiePreferences: string;
    cookiePolicy: string;
    security: string;
    legalNotice: string;
    changelog: string;
    columns: { pdf: string; images: string; utilities: string };
  };
}

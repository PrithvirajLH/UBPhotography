// Required QA viewports (docs/QUALITY-STANDARDS.md). Heights are representative; labelled emulation.
export const VIEWPORTS = [
  { w: 320, h: 568 }, { w: 360, h: 740 }, { w: 375, h: 667 }, { w: 390, h: 844 }, { w: 414, h: 896 },
  { w: 768, h: 1024 }, { w: 1024, h: 768 }, { w: 1440, h: 900 }, { w: 1920, h: 1080 },
] as const;
export const BROWSERS = ['chromium', 'firefox', 'webkit'] as const;

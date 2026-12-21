export interface HukumdarDesktopBridge {
  isDesktop: boolean;
  platform: string;
  getInfo: () => Promise<{
    isDesktop: boolean;
    platform: string;
    version: string;
    isFullscreen: boolean;
  }>;
  toggleFullscreen: () => Promise<boolean>;
  quitApp: () => Promise<void>;
  readSave: () => Promise<string | null>;
  writeSave: (rawJson: string) => Promise<boolean>;
}

declare global {
  interface Window {
    hukumdarDesktop?: HukumdarDesktopBridge;
  }
}

export {};

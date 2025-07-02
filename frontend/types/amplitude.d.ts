// Global Amplitude types for Next.js
declare global {
  interface Window {
    amplitude?: {
      add: (plugin: any) => void;
      init: (apiKey: string, options?: any) => void;
      track: (eventName: string, properties?: any) => void;
    };
    sessionReplay?: {
      plugin: (options: { sampleRate: number }) => any;
    };
  }
}

export {};

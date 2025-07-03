"use client";
import { useEffect } from "react";

interface AmplitudeProviderProps {
  amplitudeKey: string;
  children?: React.ReactNode;
}

export default function AmplitudeProvider({ amplitudeKey, children }: AmplitudeProviderProps) {
  useEffect(() => {
    if (typeof window !== "undefined" && window.amplitude) {
      try {
        if (window.sessionReplay && window.sessionReplay.plugin) {
          window.amplitude.add(window.sessionReplay.plugin({ sampleRate: 1 }));
        }
        window.amplitude.init(amplitudeKey, {
          fetchRemoteConfig: true,
          autocapture: true,
        });
      } catch (error) {
        console.warn("Amplitude initialization failed:", error);
      }
    }
  }, [amplitudeKey]);

  return <>{children}</>;
}

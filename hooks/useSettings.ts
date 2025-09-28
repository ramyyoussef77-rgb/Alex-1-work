
import { useState, useEffect, useCallback } from 'react';
import { Settings, Language, DetailLevel, CulturalContext } from '../types';

const SETTINGS_KEY = 'alex-compass-settings-v1';

const defaultSettings: Settings = {
  language: 'en',
  detailLevel: 'Detailed',
  culturalContext: 'Subtle',
};

export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const storedSettings = localStorage.getItem(SETTINGS_KEY);
      if (storedSettings) {
        return { ...defaultSettings, ...JSON.parse(storedSettings) };
      }
    } catch (error) {
      console.error("Failed to parse settings from localStorage", error);
    }
    return defaultSettings;
  });

  const saveSettings = useCallback((newSettings: Settings) => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error("Failed to save settings to localStorage", error);
    }
  }, []);

  return { settings, setSettings: saveSettings };
};

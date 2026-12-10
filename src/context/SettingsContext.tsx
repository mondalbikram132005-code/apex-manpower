import React, { createContext, useContext, useState, useEffect } from 'react';
import type { CompanySettings } from '../types';
import { getCompanySettings, updateCompanySettings } from '../services/db';
import { DEFAULT_SETTINGS as SEED_SETTINGS } from '../data/settings';

interface SettingsContextType {
  settings: CompanySettings;
  isLoading: boolean;
  refreshSettings: () => Promise<void>;
  saveSettings: (newSettings: Partial<CompanySettings>, actorEmail: string) => Promise<void>;
}

// Shown for a moment before the local database loads; same values as the seed
const DEFAULT_SETTINGS: CompanySettings = SEED_SETTINGS;

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSettings = async () => {
    try {
      const data = await getCompanySettings();
      setSettings(data);
    } catch (e) {
      console.warn('Using default settings fallback:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  // Apply the chosen design version to the whole site (and remember it for the next load)
  useEffect(() => {
    const version = settings.designVersion ?? 'v2';
    document.documentElement.dataset.design = version;
    try {
      localStorage.setItem('apex_design_version', version);
    } catch {
      /* not essential */
    }
  }, [settings.designVersion]);

  const saveSettings = async (newSettings: Partial<CompanySettings>, actorEmail: string) => {
    await updateCompanySettings(newSettings, actorEmail);
    await refreshSettings();
  };

  return (
    <SettingsContext.Provider value={{ settings, isLoading, refreshSettings, saveSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
};

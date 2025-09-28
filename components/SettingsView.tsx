
import React from 'react';
import { Settings, Language, DetailLevel, CulturalContext } from '../types';

interface SettingsViewProps {
  settings: Settings;
  setSettings: (settings: Settings) => void;
}

interface SettingOptionProps<T> {
  label: string;
  options: readonly T[];
  selectedValue: T;
  onChange: (value: T) => void;
}

const SettingOption = <T extends string>({ label, options, selectedValue, onChange }: SettingOptionProps<T>) => {
  return (
    <div className="mb-6">
      <label className="block text-sea-blue font-bold mb-2 text-lg">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            onClick={() => onChange(option)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ease-in-out transform hover:scale-105 ${
              selectedValue === option
                ? 'bg-sea-blue text-white shadow-lg'
                : 'bg-light-blue text-dark-accent hover:bg-highlight'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};


const SettingsView: React.FC<SettingsViewProps> = ({ settings, setSettings }) => {
    const handleSettingChange = <K extends keyof Settings>(key: K, value: Settings[K]) => {
        setSettings({ ...settings, [key]: value });
    };

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-3xl font-serif font-bold text-sea-blue">Settings</h2>
        <p className="text-dark-accent/80">Personalize your Alexandria Cultural Compass experience.</p>
      </div>

      <div className="w-full bg-white/60 backdrop-blur-sm p-8 rounded-lg shadow-md border border-white/30">
        <SettingOption
          label="Language Preference"
          options={['en', 'ar'] as const}
          selectedValue={settings.language}
          onChange={(value) => handleSettingChange('language', value)}
        />
        <SettingOption
          label="Content Detail Level"
          options={['Concise', 'Detailed'] as const}
          selectedValue={settings.detailLevel}
          onChange={(value) => handleSettingChange('detailLevel', value)}
        />
        <SettingOption
          label="Cultural Context Style"
          options={['Subtle', 'Explicit'] as const}
          selectedValue={settings.culturalContext}
          onChange={(value) => handleSettingChange('culturalContext', value)}
        />
      </div>
       <div className="text-center text-sm text-dark-accent/70 p-4 bg-light-blue/30 rounded-lg">
          <p>Your preferences are saved automatically on this device.</p>
        </div>
    </div>
  );
};

export default SettingsView;


import React, { createContext, useContext, useMemo } from 'react';
import { MyAlexBackendService } from '../services/myAlexService';

// We can instantiate the service here, it's a singleton for the app's lifecycle.
const myAlexService = new MyAlexBackendService({
  // In a real app, this would come from process.env
  apiKey: "YOUR_API_KEY_HERE"
});
myAlexService.initialize();

const ServiceContext = createContext<MyAlexBackendService | null>(null);

export const ServiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // useMemo ensures the same instance is provided across re-renders
  const service = useMemo(() => myAlexService, []);
  
  return (
    <ServiceContext.Provider value={service}>
      {children}
    </ServiceContext.Provider>
  );
};

export const useMyAlexService = (): MyAlexBackendService => {
  const context = useContext(ServiceContext);
  if (!context) {
    throw new Error('useMyAlexService must be used within a ServiceProvider');
  }
  return context;
};

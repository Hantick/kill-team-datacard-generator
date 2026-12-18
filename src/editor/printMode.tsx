import { createContext, useContext, type ReactNode } from 'react';

const PrintModeContext = createContext(false);

export const useBlackAndWhite = () => useContext(PrintModeContext);

export function PrintModeProvider({ value, children }: { value: boolean; children: ReactNode }) {
  return <PrintModeContext.Provider value={value}>{children}</PrintModeContext.Provider>;
}

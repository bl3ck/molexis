"use client";

import { createContext, ReactNode, useContext, useMemo, useState } from "react";

interface Substance {
  [key: string]: any;
}

interface SubstanceContextType {
  substance: Substance | null;
  updateSubstance: (newSubstance: Partial<Substance>) => void;
}

const SubstanceContext = createContext<SubstanceContextType | undefined>(undefined);

const SubstanceProvider = ({ children }: { children: ReactNode }) => {
  const [substance, setSubstance] = useState<Substance | null>(null);

  const updateSubstance = (newSubstance: Partial<Substance>) => {
    setSubstance((prev) => ({
      ...(prev || {}),
      ...newSubstance,
    }));
  };

  const value = useMemo(
    () => ({ substance, updateSubstance }),
    [substance]
  );

  return (
    <SubstanceContext.Provider value={value}>
      {children}
    </SubstanceContext.Provider>
  );
};

const useSubstanceContext = () => {
  const context = useContext(SubstanceContext);
  if (!context) {
    throw new Error(
      "useSubstanceContext must be used within a SubstanceProvider"
    );
  }
  return context;
};

export { SubstanceProvider, useSubstanceContext };

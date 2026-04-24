"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from "react";
import type { CountryData, WeightSet } from "./algorithm";
import { INITIAL_COUNTRIES } from "./data";
import { rankCountries, deriveWeights } from "./algorithm";

interface StoreState {
  countries: CountryData[];
  riskAppetite: number;
  weightOverrides: Partial<WeightSet>;
  ranked: ReturnType<typeof rankCountries>;
  weights: WeightSet;
  setRiskAppetite: (v: number) => void;
  setWeightOverride: (key: keyof WeightSet, value: number) => void;
  updateCountry: (slug: string, patch: Partial<CountryData>) => void;
}

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [countries, setCountries] = useState<CountryData[]>(INITIAL_COUNTRIES);
  const [riskAppetite, setRiskAppetite] = useState(30);
  const [weightOverrides, setWeightOverrides] = useState<Partial<WeightSet>>({});

  const setWeightOverride = useCallback(
    (key: keyof WeightSet, value: number) => {
      setWeightOverrides((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const updateCountry = useCallback(
    (slug: string, patch: Partial<CountryData>) => {
      setCountries((prev) =>
        prev.map((c) => (c.slug === slug ? { ...c, ...patch } : c))
      );
    },
    []
  );

  const weights = useMemo(
    () => deriveWeights(riskAppetite, weightOverrides),
    [riskAppetite, weightOverrides]
  );

  const ranked = useMemo(
    () => rankCountries(countries, riskAppetite, weightOverrides),
    [countries, riskAppetite, weightOverrides]
  );

  return (
    <StoreContext.Provider
      value={{
        countries,
        riskAppetite,
        weightOverrides,
        ranked,
        weights,
        setRiskAppetite,
        setWeightOverride,
        updateCountry,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be inside <StoreProvider>");
  return ctx;
}

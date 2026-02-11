import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setFamilyCodeForRequests, queryClient } from "@/lib/query-client";

const FAMILY_CODE_KEY = "@family_code";

interface FamilyCodeContextType {
  familyCode: string | null;
  isLoading: boolean;
  setFamilyCode: (code: string) => Promise<void>;
  clearFamilyCode: () => Promise<void>;
}

const FamilyCodeContext = createContext<FamilyCodeContextType | undefined>(undefined);

export function FamilyCodeProvider({ children }: { children: ReactNode }) {
  const [familyCode, setFamilyCodeState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFamilyCode();
  }, []);

  const loadFamilyCode = async () => {
    try {
      const storedCode = await AsyncStorage.getItem(FAMILY_CODE_KEY);
      setFamilyCodeState(storedCode);
      setFamilyCodeForRequests(storedCode);
    } catch (error) {
      console.error("Error loading family code:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const setFamilyCode = async (code: string) => {
    try {
      await AsyncStorage.setItem(FAMILY_CODE_KEY, code);
      setFamilyCodeState(code);
      setFamilyCodeForRequests(code);
      queryClient.invalidateQueries();
    } catch (error) {
      console.error("Error saving family code:", error);
      throw error;
    }
  };

  const clearFamilyCode = async () => {
    try {
      await AsyncStorage.removeItem(FAMILY_CODE_KEY);
      setFamilyCodeState(null);
      setFamilyCodeForRequests(null);
      queryClient.clear();
    } catch (error) {
      console.error("Error clearing family code:", error);
      throw error;
    }
  };

  return (
    <FamilyCodeContext.Provider value={{ familyCode, isLoading, setFamilyCode, clearFamilyCode }}>
      {children}
    </FamilyCodeContext.Provider>
  );
}

export function useFamilyCode() {
  const context = useContext(FamilyCodeContext);
  if (context === undefined) {
    throw new Error("useFamilyCode must be used within a FamilyCodeProvider");
  }
  return context;
}

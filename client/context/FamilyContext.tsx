import React, { createContext, useContext, useState, ReactNode } from "react";
import { FamilyMember, FamilyMemberId, familyMembers, getFamilyMember } from "@/constants/familyData";

interface FamilyContextType {
  currentMember: FamilyMember | null;
  setCurrentMemberId: (id: FamilyMemberId) => void;
  allMembers: FamilyMember[];
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [currentMemberId, setCurrentMemberId] = useState<FamilyMemberId | null>(null);

  const currentMember = currentMemberId ? getFamilyMember(currentMemberId) ?? null : null;

  return (
    <FamilyContext.Provider
      value={{
        currentMember,
        setCurrentMemberId,
        allMembers: familyMembers,
      }}
    >
      {children}
    </FamilyContext.Provider>
  );
}

export function useFamily() {
  const context = useContext(FamilyContext);
  if (context === undefined) {
    throw new Error("useFamily must be used within a FamilyProvider");
  }
  return context;
}

import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { FamilyMember, FamilyMemberId, familyMembers as staticFamilyMembers } from "@/constants/familyData";

interface FamilyContextType {
  currentMember: FamilyMember | null;
  setCurrentMemberId: (id: string) => void;
  allMembers: FamilyMember[];
  isLoading: boolean;
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(null);

  const { data: apiMembers = [], isLoading } = useQuery<FamilyMember[]>({
    queryKey: ["/api/family-members"],
    staleTime: 0,
    refetchOnMount: true,
  });

  const defaultAvatars = {
    mom: require("../../assets/images/avatar-mom.png"),
    dad: require("../../assets/images/avatar-dad.png"),
    son: require("../../assets/images/avatar-son.png"),
    daughter: require("../../assets/images/avatar-daughter.png"),
  };
  
  const getDefaultAvatar = (role: string) => {
    if (role === "Parent") return defaultAvatars.mom;
    if (role === "Grandparent") return defaultAvatars.mom;
    if (role === "Child") return defaultAvatars.son;
    return defaultAvatars.mom;
  };

  const allMembers = useMemo(() => {
    if (apiMembers.length > 0) {
      return apiMembers.map((member) => {
        const staticMember = staticFamilyMembers.find((m) => m.id === member.id);
        return {
          ...member,
          avatar: staticMember?.avatar || getDefaultAvatar(member.role),
        };
      });
    }
    return staticFamilyMembers;
  }, [apiMembers]);

  const currentMember = useMemo(() => {
    if (!currentMemberId) return null;
    return allMembers.find((m) => m.id === currentMemberId) ?? null;
  }, [currentMemberId, allMembers]);

  return (
    <FamilyContext.Provider
      value={{
        currentMember,
        setCurrentMemberId,
        allMembers,
        isLoading,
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

import React, { createContext, useContext, useState, ReactNode, useMemo } from "react";
import { ImageSourcePropType } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { FamilyMember, FamilyMemberId, familyMembers as staticFamilyMembers, getAvatarAsset } from "@/constants/familyData";

interface ApiFamilyMember {
  id: string;
  name: string;
  role: string;
  age?: number;
  color: string;
  avatarUrl?: string;
}

interface FamilyContextType {
  currentMember: FamilyMember | null;
  setCurrentMemberId: (id: string) => void;
  allMembers: FamilyMember[];
  isLoading: boolean;
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

function getAvatarForMember(member: ApiFamilyMember): ImageSourcePropType {
  if (member.avatarUrl) {
    return getAvatarAsset(member.avatarUrl);
  }
  
  const role = member.role.toLowerCase();
  
  if (role.includes("mom") || role.includes("mother")) {
    return getAvatarAsset("avatar-mom");
  }
  if (role.includes("dad") || role.includes("father")) {
    return getAvatarAsset("avatar-dad");
  }
  if (role.includes("son") || role.includes("boy")) {
    return getAvatarAsset("avatar-son");
  }
  if (role.includes("daughter") || role.includes("girl")) {
    return getAvatarAsset("avatar-daughter");
  }
  if (role.includes("grandma") || role.includes("grandmother")) {
    return getAvatarAsset("avatar-mom");
  }
  if (role.includes("grandpa") || role.includes("grandfather")) {
    return getAvatarAsset("avatar-dad");
  }
  
  if (role === "parent") {
    if (member.name.toLowerCase() === "mom" || member.name.toLowerCase() === "mother") {
      return getAvatarAsset("avatar-mom");
    }
    if (member.name.toLowerCase() === "dad" || member.name.toLowerCase() === "father") {
      return getAvatarAsset("avatar-dad");
    }
  }
  
  return getAvatarAsset("avatar-default");
}

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(null);

  const { data: apiMembers = [], isLoading, error } = useQuery<ApiFamilyMember[]>({
    queryKey: ["/api/family-members"],
    staleTime: 0,
    refetchOnMount: "always",
    retry: 3,
  });

  if (error) {
    console.error("[FamilyContext] Failed to load family members:", error);
  }

  const allMembers = useMemo(() => {
    if (apiMembers.length > 0) {
      return apiMembers.map((member) => ({
        id: member.id,
        name: member.name,
        role: member.role,
        age: member.age,
        color: member.color,
        avatar: getAvatarForMember(member),
      }));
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

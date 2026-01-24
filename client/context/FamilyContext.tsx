import React, { createContext, useContext, useState, ReactNode, useMemo } from "react";
import { ImageSourcePropType } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { FamilyMember, FamilyMemberId, familyMembers as staticFamilyMembers } from "@/constants/familyData";

interface ApiFamilyMember {
  id: string;
  name: string;
  role: string;
  age?: number;
  color: string;
  avatarUrl?: string;
  avatarUri?: string;
}

interface FamilyContextType {
  currentMember: FamilyMember | null;
  setCurrentMemberId: (id: string) => void;
  allMembers: FamilyMember[];
  isLoading: boolean;
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

const avatarAssets: Record<string, ImageSourcePropType> = {
  "avatar-mom": require("../../assets/images/avatar-mom.png"),
  "avatar-dad": require("../../assets/images/avatar-dad.png"),
  "avatar-son": require("../../assets/images/avatar-son.png"),
  "avatar-daughter": require("../../assets/images/avatar-daughter.png"),
  "avatar-default": require("../../assets/images/avatar-mom.png"),
};

function getAvatarForMember(member: ApiFamilyMember): ImageSourcePropType {
  if (member.avatarUri && member.avatarUri.startsWith("data:")) {
    return { uri: member.avatarUri };
  }
  
  if (member.avatarUrl && avatarAssets[member.avatarUrl]) {
    return avatarAssets[member.avatarUrl];
  }
  
  const roleToAvatar: Record<string, string> = {
    "Mom": "avatar-mom",
    "Dad": "avatar-dad",
    "Son": "avatar-son",
    "Daughter": "avatar-daughter",
    "Parent": "avatar-mom",
    "Child": "avatar-son",
    "Grandparent": "avatar-mom",
    "Other": "avatar-mom",
  };
  
  const avatarKey = roleToAvatar[member.role] || "avatar-mom";
  return avatarAssets[avatarKey];
}

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(null);

  const { data: apiMembers = [], isLoading } = useQuery<ApiFamilyMember[]>({
    queryKey: ["/api/family-members"],
    staleTime: 0,
    refetchOnMount: true,
  });

  const allMembers = useMemo(() => {
    if (apiMembers.length > 0) {
      return apiMembers.map((member) => ({
        id: member.id,
        name: member.name,
        role: member.role,
        age: member.age,
        color: member.color,
        avatar: getAvatarForMember(member),
        avatarUri: member.avatarUri,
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

import { ImageSourcePropType } from "react-native";
import { FamilyColors } from "./theme";

export type FamilyMemberId = "mom" | "dad" | "son" | "daughter";

export interface FamilyMember {
  id: FamilyMemberId | string;
  name: string;
  role: string;
  age?: number;
  color: string;
  avatar: ImageSourcePropType;
  avatarUri?: string;
}

export const familyMembers: FamilyMember[] = [
  {
    id: "mom",
    name: "Mom",
    role: "Parent",
    color: FamilyColors.mom,
    avatar: require("../../assets/images/avatar-mom.png"),
  },
  {
    id: "dad",
    name: "Dad",
    role: "Parent",
    color: FamilyColors.dad,
    avatar: require("../../assets/images/avatar-dad.png"),
  },
  {
    id: "son",
    name: "Alex",
    role: "Son",
    age: 13,
    color: FamilyColors.son,
    avatar: require("../../assets/images/avatar-son.png"),
  },
  {
    id: "daughter",
    name: "Emma",
    role: "Daughter",
    age: 11,
    color: FamilyColors.daughter,
    avatar: require("../../assets/images/avatar-daughter.png"),
  },
];

export const getFamilyMember = (id: FamilyMemberId): FamilyMember | undefined => {
  return familyMembers.find((member) => member.id === id);
};

import PetSection from "@/components/pets/PetSection";
import { useLocalSearchParams } from "expo-router";

export default function PetProfile() {
  const { id } = useLocalSearchParams();

  return <PetSection petId={String(id)} />;
}

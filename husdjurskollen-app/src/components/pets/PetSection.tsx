import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface PetSectionProps {
  petId: string;
}

interface Pet {
  id: number;
  name: string;
  type: string | null;
  birth_date: string | null;
  breed: string | null;
  gender: string | null;
  color: string | null;
  image_path: string | null;
}

export default function PetSection({
  petId,
}: PetSectionProps) {
  const [pet, setPet] = useState<Pet | null>(
    null,
  );

  const [imageUri, setImageUri] = useState<
    string | null
  >(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPet = async () => {
      try {
        setLoading(true);

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          console.log(userError);
          return;
        }

        if (!user) {
          return;
        }

        const { data, error } = await supabase
          .from("pets")
          .select(
            `
            id,
            name,
            type,
            birth_date,
            breed,
            gender,
            color,
            image_path
          `,
          )
          .eq("id", Number(petId))
          .eq("owner_id", user.id)
          .single();

        if (error) {
          console.log(
            "Fel när djuret hämtades:",
            error,
          );
          return;
        }

        setPet(data);

        if (data.image_path) {
          const {
            data: imageData,
            error: imageError,
          } = await supabase.storage
            .from("pet-avatars")
            .createSignedUrl(
              data.image_path,
              60 * 60,
            );

          if (imageError) {
            console.log(imageError);
          }

          if (imageData?.signedUrl) {
            setImageUri(imageData.signedUrl);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    loadPet();
  }, [petId]);

  const getAge = (birthDate: string | null) => {
    if (!birthDate) {
      return "Ålder saknas";
    }

    const birthday = new Date(
      `${birthDate}T00:00:00`,
    );

    const today = new Date();

    let age =
      today.getFullYear() -
      birthday.getFullYear();

    const birthdayPassed =
      today.getMonth() > birthday.getMonth() ||
      (today.getMonth() === birthday.getMonth() &&
        today.getDate() >= birthday.getDate());

    if (!birthdayPassed) {
      age -= 1;
    }

    return age <= 0 ? "Under 1 år" : `${age} år`;
  };

  const getLifeStage = (
    birthDate: string | null,
  ) => {
    if (!birthDate) {
      return "";
    }

    const birthday = new Date(
      `${birthDate}T00:00:00`,
    );

    const today = new Date();

    const age =
      today.getFullYear() -
      birthday.getFullYear();

    if (age < 1) {
      return "ung";
    }

    if (age >= 7) {
      return "senior";
    }

    return "vuxen";
  };

  const formatBirthDate = (
    birthDate: string | null,
  ) => {
    if (!birthDate) {
      return "Ej angivet";
    }

    return new Date(
      `${birthDate}T00:00:00`,
    ).toLocaleDateString("sv-SE");
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header />

        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color="#2d696f"
          />
        </View>
      </View>
    );
  }

  if (!pet) {
    return (
      <View style={styles.container}>
        <Header />

        <View style={styles.center}>
          <Text style={styles.errorText}>
            Djuret kunde inte hittas.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header />

      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons
          name="chevron-back"
          size={22}
          color="#2d696f"
        />
      </Pressable>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* PROFIL */}

        <View style={styles.profileTop}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={styles.avatarImage}
                />
              ) : (
                <Ionicons
                  name="paw"
                  size={42}
                  color="#2d696f"
                />
              )}
            </View>

            <View style={styles.cameraButton}>
              <Ionicons
                name="camera-outline"
                size={15}
                color="#2d696f"
              />
            </View>
          </View>

          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>
                {pet.name}
              </Text>

              {pet.gender === "Hane" && (
                <Ionicons
                  name="male"
                  size={18}
                  color="#2d696f"
                />
              )}

              {pet.gender === "Hona" && (
                <Ionicons
                  name="female"
                  size={18}
                  color="#2d696f"
                />
              )}
            </View>

            <Text style={styles.meta}>
              {pet.type || "Husdjur"}
              {pet.breed ? ` • ${pet.breed}` : ""}
            </Text>

            <View style={styles.ageBadge}>
              <Text style={styles.ageText}>
                {getAge(pet.birth_date)}

                {getLifeStage(pet.birth_date)
                  ? ` (${getLifeStage(
                      pet.birth_date,
                    )})`
                  : ""}
              </Text>
            </View>
          </View>
        </View>

        {/* GRUNDINFO */}

        <View style={styles.infoSection}>
          <InfoRow
            icon="paw-outline"
            label="Djurslag"
            value={pet.type || "Ej angivet"}
          />

          <InfoRow
            icon="pricetag-outline"
            label="Ras"
            value={pet.breed || "Ej angivet"}
          />

          <InfoRow
            icon="calendar-outline"
            label="Födelsedatum"
            value={formatBirthDate(
              pet.birth_date,
            )}
          />

          <InfoRow
            icon="heart-outline"
            label="Kön"
            value={pet.gender || "Ej angivet"}
          />

          <InfoRow
            icon="color-palette-outline"
            label="Färg"
            value={pet.color || "Ej angivet"}
          />

          <InfoRow
            icon="hardware-chip-outline"
            label="Chip-ID"
            value="Ej tillagt"
          />
        </View>

        {/* NAVIGERINGSKORT */}

        <View style={styles.navigationSection}>
          <NavigationCard
            icon="heart-outline"
            title="Hälsa & mående"
            backgroundColor="#fbe8df"
            iconColor="#a85e49"
          />

          <NavigationCard
            icon="book-outline"
            title="Hälsodagbok"
            backgroundColor="#edf6ea"
            iconColor="#2d696f"
          />

          <NavigationCard
            icon="calendar-outline"
            title="Påminnelser"
            backgroundColor="#fbe8df"
            iconColor="#a85e49"
          />

          <NavigationCard
            icon="shield-checkmark-outline"
            title="Trygghetsplan"
            backgroundColor="#e4f2f1"
            iconColor="#2d696f"
          />
        </View>
      </ScrollView>
    </View>
  );
}

interface InfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}

function InfoRow({
  icon,
  label,
  value,
}: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <Ionicons
        name={icon}
        size={17}
        color="#536665"
      />

      <Text style={styles.infoLabel}>
        {label}
      </Text>

      <Text style={styles.infoValue}>
        {value}
      </Text>
    </View>
  );
}

interface NavigationCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  backgroundColor: string;
  iconColor: string;
}

function NavigationCard({
  icon,
  title,
  backgroundColor,
  iconColor,
}: NavigationCardProps) {
  return (
    <Pressable
      style={[
        styles.navigationCard,
        { backgroundColor },
      ]}
    >
      <Ionicons
        name={icon}
        size={22}
        color={iconColor}
      />

      <Text style={styles.navigationTitle}>
        {title}
      </Text>

      <Ionicons
        name="chevron-forward"
        size={18}
        color="#536665"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fef9f3",
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 30,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  errorText: {
    fontFamily: "Rubik_400Regular",
    fontSize: 14,
    color: "#596d6b",
  },

  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fffdf8",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 18,
    marginTop: 4,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 18,
  },

  avatarWrapper: {
    position: "relative",
    marginRight: 18,
  },

  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#e7f0df",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#ffffff",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
  },

  cameraButton: {
    position: "absolute",
    right: -2,
    bottom: 4,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },

  profileInfo: {
    flex: 1,
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  name: {
    fontFamily: "CormorantGaramond_600SemiBold",
    fontSize: 32,
    color: "#165d63",
    marginRight: 5,
  },

  meta: {
    fontFamily: "Rubik_400Regular",
    fontSize: 13,
    color: "#596d6b",
    marginTop: 1,
  },

  ageBadge: {
    alignSelf: "flex-start",
    marginTop: 8,
    backgroundColor: "#f7e6c8",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  ageText: {
    fontFamily: "Rubik_500Medium",
    fontSize: 11,
    color: "#8c6237",
  },

  infoSection: {
    marginBottom: 18,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 32,
  },

  infoLabel: {
    width: 105,
    marginLeft: 8,
    fontFamily: "Rubik_500Medium",
    fontSize: 12,
    color: "#465b59",
  },

  infoValue: {
    flex: 1,
    fontFamily: "Rubik_400Regular",
    fontSize: 12,
    color: "#596d6b",
  },

  navigationSection: {
    gap: 10,
  },

  navigationCard: {
    minHeight: 52,
    borderRadius: 14,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1,
  },

  navigationTitle: {
    flex: 1,
    marginLeft: 12,
    fontFamily: "Rubik_500Medium",
    fontSize: 14,
    color: "#294f52",
  },
});

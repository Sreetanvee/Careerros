import type {
  AvatarCustomization,
  AvatarHairColorId,
  AvatarHairstyleId,
  AvatarOutfitId,
  CareerProfile,
  ProtagonistAvatarChoice,
  StudentProfileGender,
} from '../types/careerOS.ts';

export const JOANZO_REFERENCE_IMAGE =
  '/src/assets/images/joanzo_mentor_ref_1796257308789.jpg';
export const STUDENT_FEMALE_REFERENCE_IMAGE =
  '/src/assets/images/student_female_ref_1796257308236.jpg';
export const STUDENT_MALE_REFERENCE_IMAGE =
  '/src/assets/images/student_male_ref_1796257307462.jpg';

export const JOANZO_CHARACTER_SPEC =
  'Joanzo (Product Management Mentor): classic Roblox-inspired blocky 3D figure with a visibly square cube-shaped head (never a rounded human head), simple expressive cartoon eyes and confident warm smile with NO nose; distinctive memorable sculpted 3D layered wavy swept-back pompadour hair mesh in dark espresso with subtle warm silver streaks at the temples sitting naturally on top of the cube head without covering his face; rectangular blocky torso wearing a tailored charcoal blazer over a terracotta mock-neck sweater with a product lanyard badge, block arms holding a notebook, block legs in slate trousers and dark sneakers. Zero realistic human anatomy.';

export interface HairstyleOption {
  id: AvatarHairstyleId;
  label: string;
  category: 'female' | 'male';
  meshDescription: string;
}

export const AVATAR_HAIRSTYLES: HairstyleOption[] = [
  // Female student hairstyles
  {
    id: 'long-straight',
    label: 'Long straight hair',
    category: 'female',
    meshDescription:
      'sculpted 3D layered long straight hair mesh with neat bangs framing the top edge of the visibly square cube head without hiding the expressive face',
  },
  {
    id: 'ponytail',
    label: 'High ponytail',
    category: 'female',
    meshDescription:
      'sculpted 3D sleek high ponytail hair mesh swept neatly off the top of the visibly square cube head with subtle side strands keeping the simple face completely clear',
  },
  {
    id: 'shoulder-length',
    label: 'Shoulder-length hair',
    category: 'female',
    meshDescription:
      'sculpted 3D layered shoulder-length bob hair piece fitted cleanly over the cube-shaped head with tucked ends and open forehead framing the simple expressive face',
  },
  {
    id: 'braids',
    label: 'Braids',
    category: 'female',
    meshDescription:
      'sculpted 3D twin braided hair pieces draped along the sides of the visibly square cube head with clean center part keeping the simple cartoon eyes and mouth unobstructed',
  },
  {
    id: 'buns',
    label: 'Space buns',
    category: 'female',
    meshDescription:
      'sculpted 3D playful twin buns hair piece mounted cleanly on top of the visibly square cube head with neat fringe keeping the expressive face fully visible',
  },
  // Male student hairstyles
  {
    id: 'short-textured',
    label: 'Short textured hair',
    category: 'male',
    meshDescription:
      'sculpted 3D short textured layered hair mesh fitted naturally on top of the visibly square cube head with clean sides keeping the simple expressive face fully visible',
  },
  {
    id: 'side-parted',
    label: 'Side-parted hair',
    category: 'male',
    meshDescription:
      'sculpted 3D neat side-parted layered hair piece sitting crisply atop the visibly square cube head without overhanging the simple cartoon eyes',
  },
  {
    id: 'spiky',
    label: 'Spiky hair',
    category: 'male',
    meshDescription:
      'sculpted 3D stylized upward spiky hair mesh fitted cleanly onto the visibly square cube head with crisp faceted tips and clear face visibility',
  },
  {
    id: 'curly',
    label: 'Curly hair',
    category: 'male',
    meshDescription:
      'sculpted 3D fluffy curly top layered hair mesh fitted naturally over the visibly square cube head with neat sides and unobstructed expressive eyes',
  },
];

export interface HairColorOption {
  id: AvatarHairColorId;
  label: string;
  swatchHex: string;
  promptColor: string;
}

export const AVATAR_HAIR_COLORS: HairColorOption[] = [
  {
    id: 'espresso-dark',
    label: 'Espresso',
    swatchHex: '#2C221E',
    promptColor: 'deep espresso dark brown',
  },
  {
    id: 'warm-chestnut',
    label: 'Chestnut',
    swatchHex: '#634131',
    promptColor: 'warm chestnut brown',
  },
  {
    id: 'jet-black',
    label: 'Jet Black',
    swatchHex: '#18181A',
    promptColor: 'glossy jet black',
  },
  {
    id: 'golden-blonde',
    label: 'Golden Blonde',
    swatchHex: '#C79F5B',
    promptColor: 'warm golden blonde',
  },
  {
    id: 'copper-auburn',
    label: 'Auburn',
    swatchHex: '#944B33',
    promptColor: 'rich copper auburn',
  },
];

export interface OutfitOption {
  id: AvatarOutfitId;
  label: string;
  swatchHex: string;
  promptDescription: string;
}

export const AVATAR_OUTFITS: OutfitOption[] = [
  {
    id: 'sage-studio-jacket',
    label: 'Sage Studio Jacket',
    swatchHex: '#87977C',
    promptDescription:
      'muted sage studio jacket over a cream knit top with an intern lanyard badge, dark charcoal blocky trousers, and clean sneakers',
  },
  {
    id: 'terracotta-bomber',
    label: 'Terracotta Bomber',
    swatchHex: '#C66D52',
    promptDescription:
      'warm terracotta bomber jacket over an ivory crewneck with an intern lanyard badge, slate blocky cargo pants, and sneakers',
  },
  {
    id: 'mustard-overshirt',
    label: 'Mustard Overshirt',
    swatchHex: '#D7B66D',
    promptDescription:
      'warm mustard overshirt over a crisp ivory tee with an intern lanyard badge, navy blocky chinos, and sneakers',
  },
  {
    id: 'charcoal-blazer',
    label: 'Charcoal Blazer',
    swatchHex: '#3B3834',
    promptDescription:
      'modern smart-casual charcoal blazer over a pale blush shirt with an intern lanyard badge, tailored blocky trousers, and loafers',
  },
  {
    id: 'denim-hoodie',
    label: 'Denim & Hoodie',
    swatchHex: '#5A7088',
    promptDescription:
      'layered classic denim jacket over a warm ivory hoodie with an intern lanyard badge, dark blocky joggers, and high-top sneakers',
  },
];

export function getDefaultCustomization(
  profileGender: StudentProfileGender,
  avatarChoice: ProtagonistAvatarChoice,
): AvatarCustomization {
  const resolved =
    profileGender === 'female'
      ? 'female-lead'
      : profileGender === 'male'
        ? 'male-lead'
        : avatarChoice;

  if (resolved === 'male-lead') {
    return {
      hairstyle: 'short-textured',
      hairColor: 'warm-chestnut',
      outfit: 'terracotta-bomber',
    };
  }
  return {
    hairstyle: 'long-straight',
    hairColor: 'espresso-dark',
    outfit: 'sage-studio-jacket',
  };
}

export function getHairstylesForAvatar(
  profileGender: StudentProfileGender,
  avatarChoice: ProtagonistAvatarChoice,
): HairstyleOption[] {
  const resolved =
    profileGender === 'female'
      ? 'female-lead'
      : profileGender === 'male'
        ? 'male-lead'
        : avatarChoice;

  if (resolved === 'female-lead') {
    return AVATAR_HAIRSTYLES.filter((h) => h.category === 'female');
  }
  if (resolved === 'male-lead') {
    return AVATAR_HAIRSTYLES.filter((h) => h.category === 'male');
  }
  return AVATAR_HAIRSTYLES;
}

export function buildProtagonistBlueprint(params: {
  studentName: string;
  profileGender: StudentProfileGender;
  avatarChoice: ProtagonistAvatarChoice;
  customization: AvatarCustomization;
  mentorVoice: CareerProfile['mentor']['voiceName'];
}): {
  resolvedLead: ProtagonistAvatarChoice;
  leadLabel: string;
  hairstyleLabel: string;
  hairColorLabel: string;
  outfitLabel: string;
  referenceImage: string;
  studentVoiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  fullPromptDescription: string;
} {
  const resolvedLead: ProtagonistAvatarChoice =
    params.profileGender === 'female'
      ? 'female-lead'
      : params.profileGender === 'male'
        ? 'male-lead'
        : params.avatarChoice;

  const hairstyleObj =
    AVATAR_HAIRSTYLES.find((h) => h.id === params.customization.hairstyle) ??
    AVATAR_HAIRSTYLES[0];
  const colorObj =
    AVATAR_HAIR_COLORS.find((c) => c.id === params.customization.hairColor) ??
    AVATAR_HAIR_COLORS[0];
  const outfitObj =
    AVATAR_OUTFITS.find((o) => o.id === params.customization.outfit) ??
    AVATAR_OUTFITS[0];

  const leadLabel =
    resolvedLead === 'female-lead'
      ? 'Female student avatar'
      : resolvedLead === 'male-lead'
        ? 'Male student avatar'
        : 'Neutral creative student avatar';

  const referenceImage =
    resolvedLead === 'male-lead'
      ? STUDENT_MALE_REFERENCE_IMAGE
      : STUDENT_FEMALE_REFERENCE_IMAGE;

  const studentVoiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' =
    resolvedLead === 'female-lead'
      ? params.mentorVoice === 'Kore'
        ? 'Zephyr'
        : 'Kore'
      : resolvedLead === 'male-lead'
        ? params.mentorVoice === 'Charon'
          ? 'Puck'
          : 'Charon'
        : params.mentorVoice === 'Zephyr'
          ? 'Fenrir'
          : 'Zephyr';

  const fullPromptDescription = `${params.studentName} (${leadLabel}): authentic Roblox-inspired blocky 3D character with a strictly visibly square cube-shaped head (NEVER a rounded human head), simple bold expressive cartoon eyes and mouth with NO nose; hair is a ${colorObj.promptColor} ${hairstyleObj.meshDescription}; classic blocky humanoid proportions with rectangular torso wearing a ${outfitObj.promptDescription}, block arms with simple blocky hands, and block legs. Zero realistic human anatomy. Keep exact hairstyle, hair color, and outfit locked consistently across every scene.`;

  return {
    resolvedLead,
    leadLabel,
    hairstyleLabel: hairstyleObj.label,
    hairColorLabel: colorObj.label,
    outfitLabel: outfitObj.label,
    referenceImage,
    studentVoiceName,
    fullPromptDescription,
  };
}

import { GameTheme, SnakeSkin } from '../types';

export const DEFAULT_SKINS: SnakeSkin[] = [
  {
    id: 'skin_classic',
    name: 'Classic Green',
    description: 'Vibrant classic green scales with glowing eyes.',
    headColor: '#10B981',
    bodyColor: '#059669',
    glowColor: '#34D399',
    roughness: 0.3,
    metalness: 0.1,
    unlockCost: 0,
    unlocked: true,
    specialFX: 'none'
  },
  {
    id: 'skin_neon',
    name: 'Neon Cyber',
    description: 'Luminous electric cyan grid segments with high-contrast cyber glow.',
    headColor: '#06B6D4',
    bodyColor: '#0284C7',
    glowColor: '#22D3EE',
    roughness: 0.1,
    metalness: 0.8,
    unlockCost: 100,
    unlocked: false,
    specialFX: 'glitch'
  },
  {
    id: 'skin_gold',
    name: 'Metallic Gold',
    description: 'Highly reflective polished 24K gold geometry with warm ember highlights.',
    headColor: '#F59E0B',
    bodyColor: '#D97706',
    glowColor: '#FBBF24',
    roughness: 0.05,
    metalness: 0.95,
    unlockCost: 250,
    unlocked: false,
    specialFX: 'particles'
  },
  {
    id: 'skin_prism',
    name: 'Prism Void',
    description: 'Iridescent holographic prismatic gradient with rainbow light reflections.',
    headColor: '#8B5CF6',
    bodyColor: '#EC4899',
    glowColor: '#A78BFA',
    roughness: 0.1,
    metalness: 0.9,
    unlockCost: 500,
    unlocked: false,
    specialFX: 'stars'
  },
  {
    id: 'skin_dragon',
    name: 'Dragon Fire',
    description: 'Volcanic obsidian dragon scales with molten magma core embers.',
    headColor: '#EF4444',
    bodyColor: '#991B1B',
    glowColor: '#F87171',
    roughness: 0.4,
    metalness: 0.3,
    unlockCost: 800,
    unlocked: false,
    specialFX: 'fire'
  },
  {
    id: 'skin_crystal',
    name: 'Crystal Ice',
    description: 'Frosted cyan diamond glass segments with crisp inner refractions.',
    headColor: '#38BDF8',
    bodyColor: '#0284C7',
    glowColor: '#BAE6FD',
    roughness: 0.0,
    metalness: 0.1,
    unlockCost: 1200,
    unlocked: false,
    specialFX: 'particles'
  },
  {
    id: 'skin_galaxy',
    name: 'Galaxy Cosmic',
    description: 'Deep cosmic purple star-dusted nebula with swirling cosmic energy.',
    headColor: '#6366F1',
    bodyColor: '#4338CA',
    glowColor: '#818CF8',
    roughness: 0.2,
    metalness: 0.7,
    unlockCost: 2000,
    unlocked: false,
    specialFX: 'stars'
  }
];

export const DEFAULT_THEMES: GameTheme[] = [
  {
    id: 'theme_cyberpunk',
    name: 'Cyberpunk Grid',
    description: 'Neon cyan grid lines over dark obsidian arena with futuristic purple atmosphere.',
    skyColor: '#0B0813',
    gridColor: '#06B6D4',
    wallColor: '#4C1D95',
    fogColor: '#0B0813',
    ambientColor: '#8B5CF6',
    foodColor: '#F43F5E',
    unlockCost: 0,
    unlocked: true
  },
  {
    id: 'theme_space',
    name: 'Deep Space',
    description: 'Floating dark space platform surrounded by glowing starfields and distant nebulae.',
    skyColor: '#030712',
    gridColor: '#38BDF8',
    wallColor: '#1E293B',
    fogColor: '#030712',
    ambientColor: '#38BDF8',
    foodColor: '#FACC15',
    unlockCost: 150,
    unlocked: false
  },
  {
    id: 'theme_synthwave',
    name: 'Sunset Synthwave',
    description: 'Retro 80s neon grid horizon with warm magenta sun, wireframes, and palm silhouettes.',
    skyColor: '#180B22',
    gridColor: '#EC4899',
    wallColor: '#BE185D',
    fogColor: '#180B22',
    ambientColor: '#F43F5E',
    foodColor: '#06B6D4',
    unlockCost: 300,
    unlocked: false
  },
  {
    id: 'theme_volcanic',
    name: 'Volcanic Arena',
    description: 'Magma obsidian floor enclosed by glowing lava pillars and rising embers.',
    skyColor: '#1C0A0A',
    gridColor: '#EF4444',
    wallColor: '#7F1D1D',
    fogColor: '#1C0A0A',
    ambientColor: '#F97316',
    foodColor: '#F59E0B',
    unlockCost: 600,
    unlocked: false
  },
  {
    id: 'theme_emerald',
    name: 'Emerald Forest',
    description: 'Mystical ancient mossy stone arena lit by glowing green fireflies.',
    skyColor: '#022C22',
    gridColor: '#10B981',
    wallColor: '#064E3B',
    fogColor: '#022C22',
    ambientColor: '#34D399',
    foodColor: '#A855F7',
    unlockCost: 1000,
    unlocked: false
  }
];

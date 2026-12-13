// The Glass Orchard — shared tuning constants.
export const GAME_NAME = 'The Glass Orchard';
export const STAGE_W = 1280;
export const STAGE_H = 720;
export const FLOORS = 15;              // floors 0..14, boss on 14
export const MAP_COLS = 11;             // map lanes; paths wander ±1 lane per floor
export const PLAYER_MAX_HP = 72;
export const START_GOLD = 99;
export const ENERGY_PER_TURN = 3;
export const HAND_SIZE = 5;
export const POTION_SLOTS = 2;
export const DIFFICULTIES = {
  sprout: { label: 'Sprout', hpMul: 0.85, dmgMul: 0.85, goldMul: 1.15, scoreMul: 0.8 },
  keeper: { label: 'Keeper', hpMul: 1.0, dmgMul: 1.0, goldMul: 1.0, scoreMul: 1.0 },
  warden: { label: 'Warden', hpMul: 1.18, dmgMul: 1.15, goldMul: 1.25, scoreMul: 1.5 },
};
export const NODE_META = {
  battle:   { icon: 'swords', label: 'Battle',   color: '#e2703a' },
  elite:    { icon: 'horns',  label: 'Elite',    color: '#c73e5a' },
  event:    { icon: 'question', label: 'Mystery', color: '#7b6fd0' },
  rest:     { icon: 'leaf',   label: 'Rest',     color: '#3fae7a' },
  shop:     { icon: 'coin',   label: 'Shop',     color: '#d9a441' },
  treasure: { icon: 'chest',  label: 'Treasure', color: '#e8b84b' },
  boss:     { icon: 'crown',  label: 'The Heart Tree', color: '#e04f3f' },
};

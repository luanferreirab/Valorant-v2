export type Section = 'agents' | 'weapons' | 'maps'
export interface Ability { displayName: string; description: string; displayIcon: string | null; slot: string }
export interface Agent {
  uuid: string; displayName: string; description: string; displayIcon: string | null
  fullPortrait: string | null; backgroundGradientColors: string[]
  role: { displayName: string; description: string; displayIcon: string | null } | null
  abilities: Ability[]
}
export interface Weapon {
  uuid: string; displayName: string; displayIcon: string | null; category: string
  shopData: { cost: number; categoryText: string } | null
  weaponStats: { fireRate: number; magazineSize: number; reloadTimeSeconds: number; damageRanges: { rangeStartMeters: number; rangeEndMeters: number; headDamage: number; bodyDamage: number; legDamage: number }[] } | null
  skins?: WeaponSkin[]
}
export interface WeaponSkin { uuid: string; displayName: string; displayIcon: string | null; contentTierUuid: string | null }
export interface GameMap {
  uuid: string; displayName: string; narrativeDescription: string | null; tacticalDescription: string | null
  coordinates: string | null; splash: string | null; listViewIcon: string | null; displayIcon: string | null
  callouts: { regionName: string; superRegionName: string }[] | null
}
export interface Catalog { agents: Agent[]; weapons: Weapon[]; maps: GameMap[] }

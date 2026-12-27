import snapshot from '../data/catalog.json'
import skinSnapshot from '../data/weapon-skins.json'
import type { Agent, Catalog, GameMap, Section, Weapon } from '../types/catalog'

const skinsByWeapon = new Map(skinSnapshot.map(entry => [entry.uuid, entry.skins] as const))
export const initialCatalog = {
  ...snapshot,
  weapons: snapshot.weapons.map(weapon => ({ ...weapon, skins: skinsByWeapon.get(weapon.uuid) || [] })),
} as Catalog
const API = 'https://valorant-api.com/v1'
export const categories: Record<string, string> = {
  Heavy: 'Metralhadoras', Rifle: 'Rifles', Shotgun: 'Escopetas', Sidearm: 'Pistolas',
  Sniper: 'Precisão', SMG: 'Submetralhadoras', Melee: 'Corpo a corpo',
}
export const weaponCategory = (weapon: Weapon) =>
  categories[weapon.category.split('::').pop() || ''] || weapon.shopData?.categoryText || 'Outras'
export const mapCategory = (map: GameMap) => map.callouts?.length ? 'Tático' : 'Outros modos'
export const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR')
export const itemCategory = (section: Section, item: Agent | Weapon | GameMap) =>
  section === 'agents' ? (item as Agent).role?.displayName || 'Sem classe' :
  section === 'weapons' ? weaponCategory(item as Weapon) : mapCategory(item as GameMap)
export function sortAgents(agents: Agent[]) {
  return [...agents].filter(a => a.role && a.fullPortrait).sort((a,b) => a.displayName.localeCompare(b.displayName))
}
export async function refreshCatalog(signal: AbortSignal): Promise<Catalog> {
  const paths = ['agents?language=pt-BR&isPlayableCharacter=true','weapons?language=pt-BR','maps?language=pt-BR']
  const [agents, weapons, maps] = await Promise.all(paths.map(async path => {
    const response = await fetch(`${API}/${path}`, { signal })
    if (!response.ok) throw Error('Falha ao consultar catálogo')
    const json = await response.json()
    if (!Array.isArray(json.data) || !json.data.length) throw Error('Resposta inválida')
    return json.data
  }))
  return {agents, weapons, maps}
}

import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Crosshair, GlobeHemisphereWest, Heart, MagnifyingGlass, SquaresFour, Target, X, GithubLogo, List, CheckCircle, MapTrifold, UsersThree, SlidersHorizontal } from '@phosphor-icons/react'
import { A11y, Keyboard } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as SwiperInstance } from 'swiper'
import { initialCatalog, itemCategory, normalize, refreshCatalog, sortAgents, weaponCategory, mapCategory } from '../lib/catalog'
import type { Agent, Catalog, GameMap, Section, Weapon, WeaponSkin } from '../types/catalog'

type Item = Agent | Weapon | GameMap
const tabs = [
  {id:'agents', label:'Agentes', icon:UsersThree},
  {id:'weapons', label:'Arsenal', icon:Crosshair},
  {id:'maps', label:'Mapas', icon:MapTrifold},
] as const
const defaultName: Record<Section,string> = {agents:'Jett', weapons:'Vandal', maps:'Ascent'}
const sectionText = {agents:'Explore os agentes e suas habilidades.',weapons:'Compare as armas e domine seu equipamento.',maps:'Conheça os cenários e seus pontos estratégicos.'}
const sectionTitle = {agents:'AGENTES',weapons:'ARSENAL',maps:'MAPAS'}

function Media({src, alt, className, ...rest}: {src: string | null | undefined; alt: string; className?: string; loading?: 'lazy' | 'eager'}) {
  const [failed,setFailed] = useState(false)
  useEffect(() => setFailed(false),[src])
  return src && !failed ? <img src={src} alt={alt} className={className} onError={() => setFailed(true)} {...rest}/> : <div className={`media-fallback ${className || ''}`} aria-label={alt}><Crosshair size={36}/></div>
}
function AgentDetail({agent}: {agent:Agent}) {
  return <><div className="eyebrow role"><Media src={agent.role?.displayIcon} alt="" />{agent.role?.displayName}</div>
    <h1>{agent.displayName}</h1><p className="hero-description">{agent.description}</p>
    <div className="mobile-skillset"><AgentAbilities agent={agent}/></div>
  </>
}
function AgentAbilities({agent}: {agent:Agent}) {
  const [active,setActive] = useState(0)
  useEffect(()=>setActive(0),[agent.uuid])
  const ability = agent.abilities[active] || agent.abilities[0]
  return <>
    <div className="ability-heading">HABILIDADES <span>{String(agent.abilities.length).padStart(2,'0')} DISPONÍVEIS</span></div>
    <div className="abilities">{agent.abilities.map((skill,i)=><button key={skill.slot + i} className={i===active?'active':''} onClick={()=>setActive(i)} aria-label={skill.displayName} aria-pressed={i===active} title={skill.displayName}><Media src={skill.displayIcon} alt=""/><span>{({Ability1:'Q',Ability2:'E',Grenade:'C',Ultimate:'X'} as Record<string,string>)[skill.slot] || '+'}</span></button>)}</div>
    {ability && <div className="ability-detail" aria-live="polite"><b>{ability.displayName}</b><p>{ability.description}</p></div>}
  </>
}
function WeaponDetail({weapon, selectedSkin, onSelectSkin}: {weapon:Weapon; selectedSkin:WeaponSkin|null; onSelectSkin:(skin:WeaponSkin|null)=>void}) {
 return <><div className="eyebrow role"><Crosshair size={17}/>{weaponCategory(weapon)}</div><h1>{weapon.displayName}</h1>
 <p className="hero-description">Dados do equipamento e desempenho no jogo.</p>
 {(weapon.skins?.length || 0)>0 && <div className="weapon-skins"><div className="ability-heading">SKINS <span>{weapon.skins?.length} DISPONÍVEIS</span></div><div className="weapon-skin-list" role="group" aria-label={`Skins de ${weapon.displayName}`}><button className={`weapon-skin-option ${selectedSkin===null?'active':''}`} onClick={()=>onSelectSkin(null)} aria-pressed={selectedSkin===null} title={`${weapon.displayName} padrão`}><Media src={weapon.displayIcon} alt="" loading="lazy"/><span>Padrão</span></button>{weapon.skins?.map(skin=><button key={skin.uuid} className={`weapon-skin-option ${selectedSkin?.uuid===skin.uuid?'active':''}`} onClick={()=>onSelectSkin(skin)} aria-pressed={selectedSkin?.uuid===skin.uuid} title={skin.displayName}><Media src={skin.displayIcon} alt="" loading="lazy"/><span>{skin.displayName.replace(`${weapon.displayName} `,'')}</span></button>)}</div></div>}
 <div className="stats"><div><span>PREÇO</span><b>{weapon.shopData?.cost ?? '—'}</b></div><div><span>CADÊNCIA / S</span><b>{weapon.weaponStats?.fireRate ?? '—'}</b></div><div><span>CARREGADOR</span><b>{weapon.weaponStats?.magazineSize ?? '—'}</b></div></div>
 {weapon.weaponStats?.damageRanges?.length ? <div className="damage"><div className="ability-heading">DANO POR DISTÂNCIA</div><div className="damage-scroll"><table><thead><tr><th>Metros</th><th>Cabeça</th><th>Corpo</th><th>Pernas</th></tr></thead><tbody>{weapon.weaponStats.damageRanges.map(d=><tr key={d.rangeStartMeters}><td>{d.rangeStartMeters}–{d.rangeEndMeters}</td><td>{Math.round(d.headDamage)}</td><td>{Math.round(d.bodyDamage)}</td><td>{Math.round(d.legDamage)}</td></tr>)}</tbody></table></div></div>:<p className="empty-note">Estatísticas de dano não disponíveis para este equipamento.</p>}
 </>
}
function MapDetail({map}: {map:GameMap}) {
 const [showPlan,setShowPlan]=useState(false)
 useEffect(()=>setShowPlan(false),[map.uuid])
 const locations = Array.from(new Set(map.callouts?.map(c=>c.regionName) || []))
 return <><div className="eyebrow role"><GlobeHemisphereWest size={17}/>{mapCategory(map)}</div><h1>{map.displayName}</h1><p className="hero-description">{map.narrativeDescription || map.tacticalDescription || 'Explore as informações disponíveis deste cenário.'}</p>
 <div className="stats"><div><span>COORDENADAS</span><b className="small-stat">{map.coordinates || '—'}</b></div><div><span>REGIÕES</span><b>{locations.length || '—'}</b></div></div>
 {locations.length>0 && <div className="map-locations"><div className="ability-heading">PONTOS DE INTERESSE</div><div>{locations.slice(0,12).map(location=><span key={location}>{location}</span>)}</div></div>}
 {map.displayIcon && <button className="primary" onClick={()=>setShowPlan(true)}><MapTrifold size={18}/> Ver planta tática <ArrowUpRight size={17}/></button>}
 {showPlan && <div className="modal-backdrop" onClick={()=>setShowPlan(false)}><div role="dialog" aria-modal="true" aria-label={`Planta de ${map.displayName}`} className="modal" onClick={e=>e.stopPropagation()}><div className="modal-header"><h2>{map.displayName} / Planta tática</h2><button autoFocus className="icon-button" aria-label="Fechar planta" onClick={()=>setShowPlan(false)} onKeyDown={e=>{if(e.key==='Escape')setShowPlan(false)}}><X size={24}/></button></div><Media src={map.displayIcon} alt={`Planta de ${map.displayName}`}/></div></div>}
 </>
}
export function Protocol() {
 const [catalog,setCatalog] = useState<Catalog>(initialCatalog)
 const [source,setSource] = useState<'loading'|'live'|'backup'>('loading')
 const [section,setSection] = useState<Section>('agents')
 const [selected,setSelected] = useState<Record<Section,string>>({agents:'',weapons:'',maps:''})
 const [query,setQuery] = useState('')
 const [filter,setFilter] = useState('Todos')
 const [favorites,setFavorites] = useState<string[]>([])
 const [onlyFavorites,setOnlyFavorites] = useState(false)
 const [ready,setReady] = useState(false)
 const [menu,setMenu] = useState(false)
 const [weaponSkinSelections,setWeaponSkinSelections] = useState<Record<string,string>>({})
 const [agentCarousel,setAgentCarousel] = useState<SwiperInstance|null>(null)
 useEffect(()=>{
   try { const stored = JSON.parse(localStorage.getItem('protocol-favorites') || '[]'); if(Array.isArray(stored))setFavorites(stored.filter(x=>typeof x==='string')) } catch {}
   setReady(true)
   const controller = new AbortController()
   const timeout = setTimeout(()=>controller.abort(),8000)
   refreshCatalog(controller.signal).then(data=>{setCatalog(data);setSource('live')}).catch(()=>setSource('backup')).finally(()=>clearTimeout(timeout))
   return ()=>{clearTimeout(timeout);controller.abort()}
 },[])
 useEffect(()=>{if(ready){try{localStorage.setItem('protocol-favorites',JSON.stringify(favorites))}catch{}}},[favorites,ready])
 const items = useMemo<Item[]>(()=>section==='agents'?sortAgents(catalog.agents):[...catalog[section]].sort((a,b)=>a.displayName.localeCompare(b.displayName)),[catalog,section])
 const options = ['Todos',...Array.from(new Set(items.map(item=>itemCategory(section,item)))).sort()]
 const filtered = items.filter(item=>(filter==='Todos'||itemCategory(section,item)===filter)&&(!onlyFavorites||favorites.includes(item.uuid))&&normalize(item.displayName+' '+itemCategory(section,item)).includes(normalize(query.trim())))
 const current = filtered.find(item=>item.uuid===selected[section]) || filtered.find(item=>item.displayName===defaultName[section]) || filtered[0]
 const index = current?filtered.findIndex(item=>item.uuid===current.uuid):-1
 const activeWeaponSkin = section==='weapons' && current ? (current as Weapon).skins?.find(skin=>skin.uuid===weaponSkinSelections[current.uuid]) || null : null
 useEffect(()=>{if(section==='agents' && agentCarousel && !agentCarousel.destroyed && index>=0 && agentCarousel.realIndex!==index)agentCarousel.slideTo(index)},[agentCarousel,index,section])
 const switchSection = (value:Section) => {setSection(value);setFilter('Todos');setQuery('');setOnlyFavorites(false);setMenu(false)}
 const choose = (item:Item) => setSelected(p=>({...p,[section]:item.uuid}))
 const chooseWeaponSkin = (skin:WeaponSkin|null) => {if(section==='weapons' && current)setWeaponSkinSelections(p=>({...p,[current.uuid]:skin?.uuid || ''}))}
 const move = (direction:number) => {if(filtered.length){const nextIndex=(index + direction + filtered.length)%filtered.length;choose(filtered[nextIndex]);if(section==='agents' && agentCarousel && !agentCarousel.destroyed)agentCarousel.slideTo(nextIndex)}}
 const toggleFav = (id:string) => setFavorites(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id])
 const isAgent = section==='agents'
 const agent=current as Agent|undefined
 const color=isAgent && agent?.backgroundGradientColors?.[0] ? '#'+agent.backgroundGradientColors[0].slice(0,6) : '#ff4655'
 return <div className="app">
  <header className="header"><button className="brand" onClick={()=>switchSection('agents')} aria-label="Valorant Protocol, início"><div className="brand-mark"><Target size={30} weight="duotone"/></div><div><strong>VALORANT<span>.</span></strong><small>DATABASE</small></div></button>
  <nav className={menu?'nav open':'nav'} aria-label="Navegação principal">{tabs.map(tab=><button key={tab.id} onClick={()=>switchSection(tab.id)} className={tab.id===section?'active':''} aria-current={tab.id===section?'page':undefined}><tab.icon size={18}/>{tab.label}</button>)}</nav>
  <div className="header-actions"><div className="status" title={source==='live'?'API consultada nesta sessão':source==='backup'?'Usando dados locais':'Consultando a API'}><i className={source==='live'?'green':''}/>{source==='live'?'API ONLINE':source==='backup'?'MODO LOCAL':'CONECTANDO'}</div><a className="icon-button github" href="https://github.com/luanferreirab/Valorant" target="_blank" rel="noreferrer" aria-label="Repositório original"><GithubLogo size={23}/></a><button className="icon-button hamburger" onClick={()=>setMenu(!menu)} aria-label="Alternar menu" aria-expanded={menu}>{menu?<X size={24}/>:<List size={24}/>}</button></div>
  </header>
  <main className="content">
   <div className="breadcrumb"><span>ARQUIVO TÁTICO</span><i/> <span>{sectionTitle[section]}</span></div>
   {current?<section className={`hero hero-${section}`} style={{'--agent-color':color,'--name-length':Math.max(4,current.displayName.length),'--name-size':`${Math.min(22,100/Math.max(4,current.displayName.length))}cqi`,'--watermark-size':`${Math.min(38,125/Math.max(4,current.displayName.length))}cqi`} as React.CSSProperties}>
    <div className="hero-grid"/>{isAgent && <aside className="agent-side-panel"><div className="side-index"><span>SELEÇÃO DE AGENTE</span><b>{String(index+1).padStart(2,'0')} <i>/</i> {String(filtered.length).padStart(2,'0')}</b></div><div className="side-role"><Media src={agent?.role?.displayIcon} alt=""/><div><small>FUNÇÃO</small><strong>{agent?.role?.displayName}</strong></div></div><div className="side-copy"><span>PERFIL</span><p>{agent?.role?.description}</p></div><div className="side-skillset"><AgentAbilities agent={current as Agent}/></div></aside>}<div className="hero-visual" key={current.uuid}>
      {isAgent?<><div className="hero-word">{current.displayName}</div><div className="radar-background"/><Media src={(current as Agent).fullPortrait} alt={current.displayName} className="portrait" loading="eager"/></>: section==='weapons'?<><div className="hero-word">{activeWeaponSkin?.displayName || current.displayName}</div><div className="radar-background"/><Media src={activeWeaponSkin?.displayIcon || (current as Weapon).displayIcon} alt={activeWeaponSkin?.displayName || current.displayName} className="weapon-image" loading="eager"/></>:<Media src={(current as GameMap).splash || (current as GameMap).listViewIcon} alt={current.displayName} className="map-image" loading="eager"/>}
      <div className="visual-label"><Crosshair size={18}/><span>{sectionTitle[section]} / {String(index+1).padStart(2,'0')}</span></div>
    </div>
    <div className="hero-info" key={current.uuid+section}>
     {isAgent?<AgentDetail agent={current as Agent}/>:section==='weapons'?<WeaponDetail weapon={current as Weapon} selectedSkin={activeWeaponSkin} onSelectSkin={chooseWeaponSkin}/>:<MapDetail map={current as GameMap}/>}
    </div>
    <div className="hero-top"><div className="data-label"><i/> DOSSIÊ {String(index+1).padStart(2,'0')} / {String(filtered.length).padStart(2,'0')}</div><button className={`favorite icon-button ${favorites.includes(current.uuid)?'liked':''}`} title="Favoritar" aria-label={favorites.includes(current.uuid)?'Remover dos favoritos':'Adicionar aos favoritos'} aria-pressed={favorites.includes(current.uuid)} onClick={()=>toggleFav(current.uuid)}><Heart size={23} weight={favorites.includes(current.uuid)?'fill':'regular'}/></button></div>
    <div className="hero-controls"><button className="icon-button" onClick={()=>move(-1)} aria-label="Anterior"><ArrowLeft size={21}/></button><span>{String(index+1).padStart(2,'0')} <i/> {String(filtered.length).padStart(2,'0')}</span><button className="icon-button" onClick={()=>move(1)} aria-label="Próximo"><ArrowRight size={21}/></button></div>
    {isAgent && <Swiper className="agent-carousel" modules={[A11y,Keyboard]} keyboard={{enabled:true}} slidesPerView="auto" spaceBetween={8} slideToClickedSlide onSwiper={setAgentCarousel} initialSlide={Math.max(0,index)} aria-label="Selecionar agente">{filtered.map(item=><SwiperSlide key={item.uuid}><button className={`agent-pick ${current.uuid===item.uuid?'active':''}`} onClick={()=>choose(item)} aria-label={`Selecionar ${item.displayName}`} aria-pressed={current.uuid===item.uuid}><Media src={(item as Agent).fullPortrait} alt="" loading="lazy"/><span>{item.displayName}</span></button></SwiperSlide>)}</Swiper>}
   </section>:<section className="no-result"><MagnifyingGlass size={42}/><h1>Nenhum resultado</h1><p>Tente outra pesquisa ou altere os filtros.</p><button className="primary" onClick={()=>{setQuery('');setFilter('Todos');setOnlyFavorites(false)}}>Limpar filtros</button></section>}
   {section!=='agents' && <section className="catalog" aria-label="Catálogo">
    <div className="catalog-heading"><div><div className="eyebrow"><SquaresFour size={16}/> CATÁLOGO</div><h2>{sectionTitle[section]}<span>.</span></h2><p>{sectionText[section]}</p></div><div className="search-tools"><label className="search"><MagnifyingGlass size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Pesquisar..." aria-label="Pesquisar no catálogo"/>{query&&<button className="clear" onClick={()=>setQuery('')} aria-label="Limpar pesquisa"><X size={16}/></button>}</label><button onClick={()=>setOnlyFavorites(!onlyFavorites)} className={`filter-favorite ${onlyFavorites?'active':''}`} aria-pressed={onlyFavorites}><Heart size={19} weight={onlyFavorites?'fill':'regular'}/><span>Favoritos</span></button></div></div>
    <div className="filters"><div className="filter-list"><SlidersHorizontal size={19}/>{options.map(option=><button key={option} className={filter===option?'active':''} onClick={()=>setFilter(option)} aria-pressed={filter===option}>{option}</button>)}</div><span className="result-count">{filtered.length} RESULTADOS</span></div>
    <div className={`cards cards-${section}`}>{filtered.map(item=><button key={item.uuid} className={`catalog-card ${current?.uuid===item.uuid?'selected':''}`} onClick={()=>{choose(item);document.querySelector('.hero')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})}} aria-pressed={current?.uuid===item.uuid}>
      <div className="card-art"><Media src={section==='agents'?(item as Agent).fullPortrait:section==='weapons'?(item as Weapon).displayIcon:(item as GameMap).listViewIcon || (item as GameMap).splash} alt="" loading="lazy"/>{favorites.includes(item.uuid)&&<Heart className="card-heart" size={17} weight="fill"/>}{current?.uuid===item.uuid&&<span className="selected-indicator"><CheckCircle size={17} weight="fill"/></span>}</div>
      <div className="card-info"><small>{itemCategory(section,item)}</small><strong>{item.displayName}</strong><ArrowUpRight size={17}/></div>
    </button>)}</div>
   </section>}
  </main>
  <footer>
    <span>Projeto de portfólio de Luan Ferreira</span>
    <span>Dados: <a href="https://valorant-api.com/" target="_blank" rel="noreferrer">Valorant API</a> · <a href="https://playvalorant.com/pt-br/" target="_blank" rel="noreferrer">Riot Games</a></span>
  </footer>
 </div>
}

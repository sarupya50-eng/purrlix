import { useEffect, useMemo, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import {
  Activity, ArrowDownToLine, Check, ChevronDown, CircleHelp, Cpu, Download,
  Gamepad2, Grid2X2, HardDrive, Home, Keyboard, Monitor, Package, Search,
  Settings, ShieldCheck, Sparkles, Trash2, X, Zap,
} from 'lucide-react';

type Page = 'Modules' | 'Mods' | 'Resource packs' | 'Settings';
type Category = 'All' | 'New' | 'HUD' | 'Server' | 'Mechanic';
type Profile = { id: string; name: string; gameVersion: string; loader: string };
type Project = { projectId: string; slug: string; title: string; description: string; iconUrl?: string; downloads: number };
type Module = { name: string; category: Exclude<Category, 'All' | 'New'>; icon: string; enabled: boolean; fresh?: boolean };

const startingModules: Module[] = [
  { name: 'ReplayMod', category: 'Mechanic', icon: '◉', enabled: true },
  { name: 'FPS', category: 'HUD', icon: '◒', enabled: true, fresh: true },
  { name: 'CPS', category: 'HUD', icon: '◉', enabled: false },
  { name: 'Toggle Sneak/Sprint', category: 'Mechanic', icon: '➤', enabled: true },
  { name: 'Zoom', category: 'Mechanic', icon: '⌕', enabled: true, fresh: true },
  { name: 'Armor Status', category: 'HUD', icon: '⬡', enabled: true },
  { name: 'Ping', category: 'HUD', icon: '▥', enabled: true },
  { name: 'Lighting', category: 'Mechanic', icon: '☼', enabled: true, fresh: true },
  { name: 'Chat', category: 'Server', icon: '▤', enabled: true },
];
const categories: Category[] = ['All', 'New', 'HUD', 'Server', 'Mechanic'];
const pages: { name: Page; icon: typeof Home }[] = [
  { name: 'Modules', icon: Grid2X2 }, { name: 'Mods', icon: Package },
  { name: 'Resource packs', icon: Sparkles }, { name: 'Settings', icon: Settings },
];

function loadModules(): Module[] {
  try { const saved = localStorage.getItem('purrlix.module-preferences'); return saved ? JSON.parse(saved) as Module[] : startingModules; }
  catch { return startingModules; }
}

export default function App() {
  const [page, setPage] = useState<Page>('Modules');
  const [category, setCategory] = useState<Category>('All');
  const [modules, setModules] = useState<Module[]>(loadModules);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profileId, setProfileId] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [installed, setInstalled] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [profileName, setProfileName] = useState('');
  const [gameVersion, setGameVersion] = useState('1.21.1');
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);

  const selected = profiles.find(profile => profile.id === profileId) ?? profiles[0];
  const assetType = page === 'Resource packs' ? 'resourcepack' : 'mod';
  const visibleModules = useMemo(() => modules.filter(item => category === 'All' || (category === 'New' ? item.fresh : item.category === category)), [modules, category]);
  const modCount = installed.length;

  const refreshProfiles = async () => {
    const result = await invoke<Profile[]>('list_profiles');
    setProfiles(result);
    setProfileId(current => result.some(item => item.id === current) ? current : result[0]?.id ?? '');
  };
  const refreshInstalled = async (id = profileId, type = assetType) => {
    if (!id) return;
    setInstalled(await invoke<string[]>('list_installed_assets', { profileId: id, assetType: type }));
  };
  useEffect(() => { refreshProfiles().catch(e => setError(String(e))); }, []);
  useEffect(() => { if (selected) setGameVersion(selected.gameVersion); }, [profileId, profiles.length]);
  useEffect(() => { refreshInstalled().catch(e => setError(String(e))); }, [profileId, page]);
  useEffect(() => { localStorage.setItem('purrlix.module-preferences', JSON.stringify(modules)); }, [modules]);

  const toggleModule = (name: string) => setModules(items => items.map(item => item.name === name ? { ...item, enabled: !item.enabled } : item));
  const runSearch = async () => {
    if (!selected) return;
    setLoading(true); setError(''); setNotice('');
    try {
      const results = await invoke<Project[]>('search_modrinth', { query, gameVersion: selected.gameVersion, assetType });
      setProjects(results);
      if (!results.length) setNotice('No compatible results. Try a different search or check your profile version.');
    } catch (e) { setError(String(e)); }
    finally { setLoading(false); }
  };
  const createProfile = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await invoke<Profile[]>('create_profile', { name: profileName, gameVersion });
      setProfiles(result); setProfileId(result[result.length - 1].id); setProfileName(''); setNotice('Profile created.');
    } catch (e) { setError(String(e)); }
    finally { setBusy(false); }
  };
  const install = async (project: Project) => {
    if (!selected) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await invoke<{ fileName: string }>('install_modrinth_asset', { profileId: selected.id, projectId: project.projectId, gameVersion: selected.gameVersion, assetType });
      await refreshInstalled(selected.id, assetType); setNotice(`Installed ${result.fileName} to ${selected.name}.`);
    } catch (e) { setError(String(e)); }
    finally { setBusy(false); }
  };
  const remove = async (fileName: string) => {
    if (!selected) return;
    setBusy(true); setError('');
    try { await invoke('remove_installed_asset', { profileId: selected.id, fileName, assetType }); await refreshInstalled(selected.id, assetType); setNotice(`Removed ${fileName}.`); }
    catch (e) { setError(String(e)); }
    finally { setBusy(false); }
  };

  return <div className="desktop-scene">
    <div className="scene-blur" aria-hidden="true"><span className="scene-sun"/><span className="scene-hill hill-a"/><span className="scene-hill hill-b"/><span className="scene-block block-a"/><span className="scene-block block-b"/><span className="scene-block block-c"/></div>
    <div className="game-hud" aria-hidden="true"><span>1.21.1 · Fabric</span><span>FPS --</span><span>XYZ -- / -- / --</span></div>
    <section className="launcher-window">
      <header className="window-bar">
        <div className="brand"><div className="brand-mark">P</div><div><b>PURRLIX</b><span>CLIENT</span></div></div>
        <nav className="top-nav">{pages.map(item => <button key={item.name} className={page === item.name ? 'selected' : ''} onClick={() => setPage(item.name)}><item.icon size={13}/>{item.name === 'Resource packs' ? 'PACKS' : item.name.toUpperCase()}</button>)}</nav>
        <div className="window-actions"><button className="help-button" title="About this preview" onClick={() => setHelpOpen(true)}><CircleHelp size={15}/></button><button className="close-window" aria-label="Close help" onClick={() => setHelpOpen(false)}><X size={15}/></button></div>
      </header>
      <div className="profile-strip">
        <div className="profile-list"><label htmlFor="profile-select">PROFILES</label><div className="profile-select-wrap"><select id="profile-select" value={profileId} onChange={event => setProfileId(event.target.value)}>{profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.name}</option>)}</select><ChevronDown size={13}/></div><div className="profile-info"><Gamepad2 size={13}/><span>{selected ? `${selected.gameVersion} · Fabric` : 'Loading profile…'}</span></div></div>
        <div className="category-area"><div className="category-tabs">{categories.map(item => <button key={item} className={category === item ? `active ${item.toLowerCase()}` : ''} onClick={() => setCategory(item)}>{item}</button>)}<span className="category-spacer"/><span className="grid-indicator"><Grid2X2 size={13}/><ChevronDown size={12}/></span><label className="quick-search"><Search size={12}/><input aria-label="Filter modules" placeholder="FILTER" onChange={event => { if (event.target.value) setCategory('All'); }}/></label></div>
          {page === 'Modules' && <div className="module-grid">{visibleModules.map(item => <article className="module-card" key={item.name}><div className="module-art"><span className="module-symbol">{item.icon}</span>{item.fresh && <span className="new-dot"/>}</div><div className="module-name">{item.name}</div><div className="module-actions"><span>OPTIONS</span><button aria-label={`${item.name} options (coming later)`} title="Module configuration is not connected yet" onClick={() => setNotice(`${item.name} settings are a UI preview; in-game module support is not implemented.`)}><Settings size={12}/></button></div><button className={`module-toggle ${item.enabled ? 'enabled' : 'disabled'}`} onClick={() => toggleModule(item.name)}><span>{item.enabled ? 'ENABLED' : 'DISABLED'}</span></button></article>)}</div>}
          {page === 'Mods' && <Catalog assetType="mod" selected={selected} query={query} setQuery={setQuery} projects={projects} installed={installed} loading={loading} busy={busy} runSearch={runSearch} install={install} remove={remove}/ >}
          {page === 'Resource packs' && <Catalog assetType="resourcepack" selected={selected} query={query} setQuery={setQuery} projects={projects} installed={installed} loading={loading} busy={busy} runSearch={runSearch} install={install} remove={remove}/ >}
          {page === 'Settings' && <div className="settings-screen"><div className="settings-heading"><div className="eyebrow">PROFILE & CLIENT</div><h1>Settings</h1></div><div className="settings-cards"><div className="setting-card"><Cpu size={17}/><div><b>Active profile</b><span>{selected ? `${selected.name} · Minecraft ${selected.gameVersion}` : 'No profile loaded'}</span></div></div><div className="setting-card"><HardDrive size={17}/><div><b>Installed mods</b><span>{modCount} file{modCount === 1 ? '' : 's'} in this profile</span></div></div><div className="setting-card"><ShieldCheck size={17}/><div><b>Official sign-in</b><span>Microsoft authentication is not implemented yet.</span></div></div><div className="setting-card"><Keyboard size={17}/><div><b>Right Shift in-game menu</b><span>Requires a Fabric companion mod; not implemented in this preview.</span></div></div></div><div className="new-profile"><div><b>Create a profile</b><span>Separate mod and resource-pack folders for each version.</span></div><form onSubmit={createProfile}><input value={profileName} onChange={event => setProfileName(event.target.value)} placeholder="Profile name" maxLength={48} required/><input value={gameVersion} onChange={event => setGameVersion(event.target.value)} placeholder="Minecraft version" maxLength={32} required/><button disabled={busy}><span>+</span> CREATE FABRIC PROFILE</button></form></div></div>}
        </div>
      </div>
      {page === 'Modules' && <footer className="window-footer"><div className="footer-left"><span className="status-light"/> UI PREVIEW <span className="footer-divider">·</span> {selected?.name ?? 'PROFILE'}</div><div className="footer-right"><button onClick={() => setNotice('Profile saving is managed automatically. Module switches are local UI preferences only.')}>SAVE PREFERENCES</button><button className="hud-layout" onClick={() => setNotice('HUD layout editor is not implemented in this preview.')}>EDIT HUD LAYOUT</button></div></footer>}
      {page !== 'Modules' && <footer className="window-footer"><div className="footer-left"><span className="status-light"/> PROFILE READY <span className="footer-divider">·</span> {selected?.gameVersion ?? '—'}</div><div className="footer-right"><span className="footer-small">Purrlix is an independent project</span></div></footer>}
      {error && <div className="toast error-toast" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={14}/></button></div>}
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={14}/></button></div>}
      {helpOpen && <div className="dialog-backdrop" onClick={() => setHelpOpen(false)}><section className="help-dialog" role="dialog" aria-modal="true" aria-label="About Purrlix" onClick={event => event.stopPropagation()}><button className="dialog-close" onClick={() => setHelpOpen(false)}><X size={15}/></button><ShieldCheck size={23}/><h2>Purrlix preview</h2><p>This original interface is inspired by compact Minecraft client menus. Module switches are visual preferences only; in-game features, Microsoft sign-in, and game launching are not connected yet.</p><button className="dialog-ok" onClick={() => setHelpOpen(false)}>GOT IT</button></section></div>}
    </section>
  </div>;
}

function Catalog({ assetType, selected, query, setQuery, projects, installed, loading, busy, runSearch, install, remove }: {
  assetType: 'mod' | 'resourcepack'; selected?: Profile; query: string; setQuery: (value: string) => void; projects: Project[]; installed: string[]; loading: boolean; busy: boolean;
  runSearch: () => Promise<void>; install: (project: Project) => Promise<void>; remove: (fileName: string) => Promise<void>;
}) {
  const isMods = assetType === 'mod';
  return <div className="catalog-screen"><div className="catalog-title"><div><div className="eyebrow">MODRINTH · {selected?.gameVersion ?? 'NO PROFILE'}</div><h1>{isMods ? 'Mod library' : 'Resource packs'}</h1></div><div className="catalog-count"><span>{installed.length}</span> INSTALLED</div></div><form className="catalog-search" onSubmit={event => { event.preventDefault(); void runSearch(); }}><Search size={15}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={isMods ? 'Search Fabric mods…' : 'Search resource packs…'}/><button disabled={loading || !selected}>{loading ? 'SEARCHING' : 'SEARCH'}</button></form><div className="catalog-columns"><section><div className="small-heading">COMPATIBLE PROJECTS <span>{projects.length} RESULTS</span></div>{projects.length ? projects.map(project => <article className="catalog-item" key={project.projectId}>{project.iconUrl ? <img src={project.iconUrl} alt=""/> : <div className="catalog-icon">{isMods ? <Package size={17}/> : <Sparkles size={17}/>}</div>}<div className="catalog-copy"><b>{project.title}</b><span>{project.description || project.slug}</span><small>{project.downloads.toLocaleString()} downloads · Modrinth</small></div><button disabled={busy} onClick={() => void install(project)}><Download size={14}/> INSTALL</button></article>) : <div className="catalog-empty">Search the Modrinth catalog for projects compatible with this profile.</div>}</section><section><div className="small-heading">IN THIS PROFILE <span>{installed.length} FILES</span></div>{installed.length ? installed.map(file => <div className="installed-item" key={file}><span>{file}</span><button title={`Remove ${file}`} disabled={busy} onClick={() => void remove(file)}><Trash2 size={14}/></button></div>) : <div className="catalog-empty">Nothing installed here yet.</div>}</section></div><p className="catalog-footnote"><ShieldCheck size={13}/> Downloads are SHA-512 verified. Review third-party licenses and dependencies.</p></div>;
}

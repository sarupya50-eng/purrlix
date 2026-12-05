import { useEffect, useMemo, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Download, Gamepad2, LoaderCircle, Package, Plus, Search, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';

type Page = 'Home' | 'Mods' | 'Resource packs' | 'Settings';
type Profile = { id: string; name: string; gameVersion: string; loader: string };
type Project = { projectId: string; slug: string; title: string; description: string; iconUrl?: string; downloads: number };
const pages: Page[] = ['Home', 'Mods', 'Resource packs', 'Settings'];

export default function App() {
  const [page, setPage] = useState<Page>('Home');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profileId, setProfileId] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [installed, setInstalled] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [profileName, setProfileName] = useState('');
  const [gameVersion, setGameVersion] = useState('1.21.1');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const selected = profiles.find(profile => profile.id === profileId) ?? profiles[0];
  const assetType = page === 'Resource packs' ? 'resourcepack' : 'mod';
  const installedCount = useMemo(() => installed.length, [installed]);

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

  const runSearch = async () => {
    if (!selected) return;
    setLoading(true); setError(''); setNotice('');
    try {
      const results = await invoke<Project[]>('search_modrinth', { query, gameVersion: selected.gameVersion, assetType });
      setProjects(results);
      if (!results.length) setNotice('No compatible results found. Try another search or check the profile version.');
    } catch (e) { setError(String(e)); }
    finally { setLoading(false); }
  };
  const createProfile = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await invoke<Profile[]>('create_profile', { name: profileName, gameVersion });
      setProfiles(result);
      setProfileId(result[result.length - 1].id);
      setProfileName(''); setNotice('Profile created.');
    } catch (e) { setError(String(e)); }
    finally { setBusy(false); }
  };
  const install = async (project: Project) => {
    if (!selected) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await invoke<{ fileName: string; projectTitle: string }>('install_modrinth_asset', {
        profileId: selected.id, projectId: project.projectId, gameVersion: selected.gameVersion, assetType,
      });
      await refreshInstalled(selected.id, assetType);
      setNotice(`Installed ${result.fileName} to ${selected.name}.`);
    } catch (e) { setError(String(e)); }
    finally { setBusy(false); }
  };
  const remove = async (fileName: string) => {
    if (!selected) return;
    setBusy(true); setError('');
    try {
      await invoke('remove_installed_asset', { profileId: selected.id, fileName, assetType });
      await refreshInstalled(selected.id, assetType);
      setNotice(`Removed ${fileName}.`);
    } catch (e) { setError(String(e)); }
    finally { setBusy(false); }
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">P</div><div><b>purrlix</b><span>MINECRAFT LAUNCHER</span></div></div>
      <label className="side-label" htmlFor="profile-select">ACTIVE PROFILE</label>
      <select id="profile-select" className="profile-select" value={profileId} onChange={event => setProfileId(event.target.value)}>{profiles.map(p => <option key={p.id} value={p.id}>{p.name} · {p.gameVersion}</option>)}</select>
      <div className="side-label">LIBRARY</div>
      <nav>{pages.map(item => <button key={item} className={`nav-item ${page === item ? 'active' : ''}`} onClick={() => setPage(item)}>{item === 'Home' ? <Gamepad2 size={17}/> : item === 'Mods' ? <Package size={17}/> : item === 'Resource packs' ? <Sparkles size={17}/> : <ShieldCheck size={17}/>}<span>{item}</span>{item === 'Mods' && <small>{installedCount}</small>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="status-card"><div><i/> PROFILE READY</div><p>{selected ? `${selected.loader} · Minecraft ${selected.gameVersion}` : 'Create a profile to begin.'}</p><small>Game authentication and launching are not implemented yet.</small></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">PURRLIX <i>/</i> {page.toUpperCase()}</div><div className="account-note">Microsoft sign-in <span>NOT IMPLEMENTED</span></div></header>
      <div className="page-content">
        {page === 'Home' && <>
          <div className="eyebrow">YOUR MINECRAFT, YOUR WAY</div><h1>Build your <em>world.</em></h1><p className="lead">Manage isolated profiles and install compatible community mods and resource packs.</p>
          <section className="launch-card"><div className="launch-icon"><Gamepad2/></div><div className="launch-copy"><b>{selected?.name ?? 'No profile selected'}</b><span>{selected ? `Minecraft ${selected.gameVersion} · Fabric` : 'Create a profile to get started'}</span></div><button className="play-button" disabled title="Minecraft install, official sign-in, and game launching are not implemented in this MVP">PLAY · COMING LATER</button></section>
          <div className="grid-two"><section className="panel"><div className="eyebrow">ACTIVE PROFILE</div><h2>{selected?.name ?? 'No profile yet'}</h2><p>{selected ? `Version ${selected.gameVersion} · ${installedCount} installed ${page === 'Resource packs' ? 'packs' : 'mods'} shown for the selected tab.` : 'Create your first profile below.'}</p><button className="secondary" onClick={() => setPage('Mods')}>Browse compatible mods →</button></section><section className="panel"><div className="eyebrow">PROFILE SETUP</div><h2>New profile</h2><form className="profile-form" onSubmit={createProfile}><input value={profileName} onChange={e => setProfileName(e.target.value)} placeholder="Profile name" maxLength={48} required/><input value={gameVersion} onChange={e => setGameVersion(e.target.value)} placeholder="Minecraft version" maxLength={32} required/><button className="secondary" disabled={busy}><Plus size={15}/> Create Fabric profile</button></form></section></div>
          <div className="safety"><ShieldCheck size={18}/><span>Mods are third-party files. Check each project's compatibility, dependencies, and license. Purrlix verifies downloaded files with SHA-512 before saving.</span></div>
        </>}
        {(page === 'Mods' || page === 'Resource packs') && <>
          <div className="eyebrow">MODRINTH · {selected?.gameVersion ?? 'NO PROFILE'}</div><h1>{page === 'Mods' ? <>Mod <em>catalog.</em></> : <>Resource <em>packs.</em></>}</h1><p className="lead">Search projects filtered for the active profile and install them directly into its local folder.</p>
          <form className="search-row" onSubmit={event => { event.preventDefault(); void runSearch(); }}><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={page === 'Mods' ? 'Search Fabric mods on Modrinth' : 'Search resource packs on Modrinth'}/><button disabled={loading || !selected}>{loading ? <LoaderCircle className="spin" size={16}/> : 'Search'}</button></form>
          <div className="catalog-layout"><section><div className="section-title">COMPATIBLE PROJECTS <span>{projects.length} results</span></div>{projects.length ? <div className="project-list">{projects.map(project => <article className="project" key={project.projectId}>{project.iconUrl ? <img src={project.iconUrl} alt=""/> : <div className="project-icon">{assetType === 'mod' ? <Package size={19}/> : <Sparkles size={19}/>}</div>}<div className="project-copy"><b>{project.title}</b><span>{project.description || project.slug}</span><small>{project.downloads.toLocaleString()} downloads · Modrinth</small></div><button className="install-button" disabled={busy || !selected || installed.some(name => name.toLowerCase().includes(project.slug.toLowerCase()))} onClick={() => void install(project)}><Download size={15}/><span>Install</span></button></article>)}</div> : <div className="empty">Search Modrinth to find projects compatible with this profile.</div>}</section>
          <section><div className="section-title">INSTALLED IN PROFILE <span>{installed.length}</span></div>{installed.length ? <div className="installed-list">{installed.map(file => <div className="installed-file" key={file}><span>{file}</span><button aria-label={`Remove ${file}`} disabled={busy} onClick={() => void remove(file)}><Trash2 size={15}/></button></div>)}</div> : <div className="empty">No {page === 'Mods' ? 'mods' : 'resource packs'} installed in this profile yet.</div>}</section></div>
        </>}
        {page === 'Settings' && <><div className="eyebrow">PREFERENCES</div><h1>Launcher <em>status.</em></h1><p className="lead">This MVP implements profile storage and Modrinth file management.</p><div className="settings-list"><div><b>Microsoft sign-in</b><span>Not implemented. No credentials are collected by Purrlix.</span></div><div><b>Minecraft/Fabric installation and launch</b><span>Not implemented. The Play button is intentionally disabled.</span></div><div><b>Right Shift in-game overlay</b><span>Not implemented. An in-game Fabric companion mod is required for this feature.</span></div><div><b>Mod dependency resolution</b><span>Required dependencies are detected; installs that need them are stopped rather than partially installed.</span></div><div><b>Profile data</b><span>Stored in the operating system's application-data directory.</span></div></div></>}
        {error && <div className="message error" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
        {notice && <div className="message success" role="status">{notice}<button onClick={() => setNotice('')}>Dismiss</button></div>}
      </div>
      <footer className="footer">PURRLIX · PROFILE + MODRINTH MVP <span>NOT AN OFFICIAL MINECRAFT PRODUCT</span></footer>
    </main>
  </div>;
}

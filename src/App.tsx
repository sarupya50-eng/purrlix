import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownToLine, Battery, Check, ChevronDown, CircleHelp, Cpu,
  Download, Gamepad2, HardDrive, Home, Keyboard, Leaf, Monitor, Package,
  Play, Plus, Rocket, Settings, ShieldCheck, Sparkles, SlidersHorizontal,
  Smartphone, X, Zap,
} from 'lucide-react';

type Page = 'Home' | 'Mods' | 'Resource packs' | 'Settings';
type ModItem = { name: string; description: string; tag: string; installed: boolean; icon: string };
const initialMods: ModItem[] = [
  { name: 'Sodium', description: 'Reworks rendering for a major frame-rate boost.', tag: 'RENDERING', installed: true, icon: 'S' },
  { name: 'Lithium', description: 'Optimizes game logic, mob AI, and physics.', tag: 'GAMEPLAY', installed: true, icon: 'L' },
  { name: 'ImmediatelyFast', description: 'Speeds up GUI, text, particles, and entities.', tag: 'RENDERING', installed: true, icon: 'I' },
  { name: 'Entity Culling', description: 'Skips rendering entities hidden behind blocks.', tag: 'RENDERING', installed: true, icon: 'E' },
  { name: 'FerriteCore', description: 'Reduces memory use to help avoid stutters.', tag: 'MEMORY', installed: true, icon: 'F' },
  { name: 'Dynamic FPS', description: 'Reduces resource use while Minecraft is idle.', tag: 'UTILITY', installed: true, icon: 'D' },
  { name: 'Smart FPS Booster', description: 'Performance profiles and an optional FPS overlay.', tag: 'UTILITY', installed: false, icon: '↗' },
  { name: 'Hotwire', description: 'Optional Fabric mod management and live-change tools.', tag: 'OPTIONAL', installed: false, icon: 'H' },
];
const nav: { name: Page; icon: typeof Home }[] = [
  { name: 'Home', icon: Home }, { name: 'Mods', icon: Package },
  { name: 'Resource packs', icon: Sparkles }, { name: 'Settings', icon: Settings },
];

function readStored<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}

export default function App() {
  const [page, setPage] = useState<Page>('Home');
  const [mods, setMods] = useState<ModItem[]>(() => readStored('purrlix.mods', initialMods));
  const [profile, setProfile] = useState(() => readStored('purrlix.profile', 'Balanced'));
  const [quickOpen, setQuickOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [fpsCap, setFpsCap] = useState(() => readStored('purrlix.fpsCap', 'Unlimited'));
  const [ram, setRam] = useState(() => readStored('purrlix.ram', '4 GB'));
  const [reduceMotion, setReduceMotion] = useState(() => readStored('purrlix.reduceMotion', false));

  useEffect(() => { localStorage.setItem('purrlix.mods', JSON.stringify(mods)); }, [mods]);
  useEffect(() => { localStorage.setItem('purrlix.profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('purrlix.fpsCap', JSON.stringify(fpsCap)); }, [fpsCap]);
  useEffect(() => { localStorage.setItem('purrlix.ram', JSON.stringify(ram)); }, [ram]);
  useEffect(() => { localStorage.setItem('purrlix.reduceMotion', JSON.stringify(reduceMotion)); }, [reduceMotion]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code === 'ShiftRight' && !event.repeat) setQuickOpen(value => !value);
      if (event.key === 'Escape') setQuickOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3300);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const installedCount = useMemo(() => mods.filter(mod => mod.installed).length, [mods]);
  const toggleMod = (name: string) => setMods(list => list.map(mod => mod.name === name ? { ...mod, installed: !mod.installed } : mod));
  const notReady = (feature: string) => setToast(`${feature} integration is not connected yet. This build is a UI prototype.`);

  return (
    <div className={`app-shell ${reduceMotion ? 'reduce-motion' : ''}`}>
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">P</div><div><strong>purrlix</strong><span>GAME LAUNCHER</span></div></div>
        <div className="profile-switch"><div className="profile-avatar">P</div><div className="profile-copy"><b>Default profile</b><span>Minecraft · Fabric</span></div><ChevronDown size={15}/></div>
        <div className="side-label">LIBRARY</div>
        <nav>{nav.map(({ name, icon: Icon }) => <button key={name} className={`nav-item ${page === name ? 'active' : ''}`} onClick={() => setPage(name)}><Icon size={17}/><span>{name}</span>{name === 'Mods' && <small>{installedCount}</small>}</button>)}</nav>
        <div className="sidebar-bottom"><div className="status-card"><div className="status-head"><span className="status-dot"/> READY TO CONFIGURE</div><p>Set up your perfect profile. Game installation is coming later.</p><button onClick={() => setPage('Settings')}>Open settings <span>↗</span></button></div><div className="sidebar-foot"><span>PREVIEW BUILD 0.1.0</span><button aria-label="Help" onClick={() => setToast('Purrlix preview: launcher integrations are not connected yet.')}><CircleHelp size={16}/></button></div></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumb"><span>PU​​RRLIX</span><i>/</i><b>{page.toUpperCase()}</b></div><div className="top-actions"><button className="icon-btn" title="Quick settings (Right Shift)" onClick={() => setQuickOpen(true)}><Keyboard size={16}/><span>RIGHT SHIFT</span></button><button className="account-btn" onClick={() => notReady('Microsoft sign-in')}><span className="account-orb">?</span><span>Connect account</span><ChevronDown size={14}/></button></div></header>
        <div className="page-content">
          {page === 'Home' && <>
            <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR NEXT ADVENTURE STARTS HERE</div><h1>Ready when<br/>you <em>are.</em></h1><p className="welcome-copy">A smoother Minecraft experience, tuned your way.</p></div><div className="hero-logo" aria-hidden="true"><div className="logo-glow"/><div className="logo-glyph">P</div><div className="orbit orbit-one"/><div className="orbit orbit-two"/><span className="spark spark-a">✦</span><span className="spark spark-b">✧</span></div></section>
            <section className="launch-card"><div className="launch-info"><div className="launch-icon"><Gamepad2 size={21}/></div><div><div className="launch-title">Minecraft Java Edition <span className="pill">FABRIC</span></div><div className="launch-sub">Profile setup preview <span className="separator">·</span> 1.21.x target <span className="separator">·</span> {installedCount} catalog mods selected</div></div></div><button className="play-button" onClick={() => notReady('Game launch')}><Play size={16} fill="currentColor"/> PLAY <span className="play-arrow">↗</span></button></section>
            <div className="section-heading"><div><div className="eyebrow">BUILT FOR YOUR SETUP</div><h2>Performance, <em>your way.</em></h2></div><button className="text-link" onClick={() => setPage('Mods')}>Manage mods <span>→</span></button></div>
            <div className="feature-grid"><article className="feature-card"><div className="feature-icon violet"><Zap size={18}/></div><div className="feature-title">FPS profile</div><div className="feature-copy">Choose the balance that feels right.</div><div className="select-wrap"><select value={profile} onChange={event => setProfile(event.target.value)} aria-label="FPS profile"><option>Balanced</option><option>Max FPS</option><option>Battery Saver</option><option>Custom</option></select><ChevronDown size={14}/></div></article><article className="feature-card"><div className="feature-icon pink"><Activity size={18}/></div><div className="feature-title">Performance mods</div><div className="feature-copy">A curated starting point for Fabric.</div><div className="feature-bottom"><div className="mini-stack">{mods.filter(m => m.installed).slice(0, 4).map(m => <span key={m.name}>{m.icon}</span>)}</div><button className="tiny-link" onClick={() => setPage('Mods')}>{installedCount} selected <span>↗</span></button></div></article><article className="feature-card"><div className="feature-icon blue"><ShieldCheck size={18}/></div><div className="feature-title">Your account, your choice</div><div className="feature-copy">Official Microsoft sign-in integration planned.</div><div className="feature-bottom"><span className="muted-status"><span className="status-dot dim"/> NOT CONNECTED</span><button className="tiny-link" onClick={() => notReady('Microsoft sign-in')}>Learn more <span>↗</span></button></div></article></div>
            <section className="lower-grid"><div className="panel quick-panel"><div className="panel-heading"><div><span className="eyebrow">SHORTCUTS</span><h3>Quick access</h3></div><SlidersHorizontal size={17}/></div><button className="shortcut-row" onClick={() => setPage('Mods')}><span className="shortcut-icon"><Package size={16}/></span><span><b>Browse mod catalog</b><small>Manage your performance toolkit</small></span><span className="row-arrow">↗</span></button><button className="shortcut-row" onClick={() => setPage('Resource packs')}><span className="shortcut-icon"><Sparkles size={16}/></span><span><b>Resource packs</b><small>Preview pack management</small></span><span className="row-arrow">↗</span></button></div><div className="panel setup-panel"><div className="panel-heading"><div><span className="eyebrow">PROFILE STATUS</span><h3>Looking good.</h3></div><span className="setup-ring"><Check size={15}/></span></div><p>This is a launcher preview. Your game, Java runtime, and mod files are not installed yet.</p><button className="outline-button" onClick={() => setPage('Settings')}>Review preferences <span>→</span></button></div></section>
          </>}
          {page === 'Mods' && <><div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR TOOLKIT</div><h1>Mod <em>catalog.</em></h1><p className="welcome-copy">Choose the mods you want in your profile. Selection here is saved locally; it does not download files yet.</p></div><button className="outline-button add-mod" onClick={() => notReady('Modrinth mod browser')}><Plus size={16}/> Browse Modrinth</button></div><div className="notice"><ShieldCheck size={17}/><span>Compatibility depends on Minecraft version, Fabric loader, and mod dependencies. Review project pages before installing.</span></div><div className="mod-grid">{mods.map(mod => <article className="mod-card" key={mod.name}><div className="mod-card-top"><div className="mod-avatar">{mod.icon}</div><span className={`tag ${mod.tag === 'OPTIONAL' ? 'tag-optional' : ''}`}>{mod.tag}</span></div><h3>{mod.name}</h3><p>{mod.description}</p><div className="mod-card-bottom"><span className={mod.installed ? 'installed-label' : 'available-label'}><span className={`status-dot ${mod.installed ? '' : 'dim'}`}/>{mod.installed ? 'IN PROFILE' : 'OPTIONAL'}</span><button className={`toggle ${mod.installed ? 'on' : ''}`} aria-label={`${mod.installed ? 'Remove' : 'Add'} ${mod.name}`} aria-pressed={mod.installed} onClick={() => toggleMod(mod.name)}><span/></button></div></article>)}</div></>}
          {page === 'Resource packs' && <><div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-line"/> MAKE IT YOURS</div><h1>Resource <em>packs.</em></h1><p className="welcome-copy">Keep your favorite looks organized by profile.</p></div><button className="outline-button add-mod" onClick={() => notReady('Resource-pack import')}><Plus size={16}/> Add pack</button></div><div className="empty-state"><div className="empty-art"><Sparkles size={28}/></div><h2>A world of your own.</h2><p>Resource-pack import and previews will be connected when profile file management is implemented.</p><button className="outline-button" onClick={() => setPage('Settings')}>View launcher settings <span>→</span></button></div></>}
          {page === 'Settings' && <><div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-line"/> MAKE IT FEEL RIGHT</div><h1>Launcher <em>settings.</em></h1><p className="welcome-copy">Preferences are stored on this device for the UI prototype.</p></div></div><div className="settings-layout"><div className="settings-group"><div className="settings-heading"><SlidersHorizontal size={17}/><div><h3>Performance</h3><p>Choose your default experience.</p></div></div><SettingSelect icon={<Activity size={16}/>} title="Performance profile" description="Affects the profile preset when game support is added." value={profile} onChange={setProfile} options={['Balanced', 'Max FPS', 'Battery Saver', 'Custom']}/><SettingSelect icon={<Monitor size={16}/>} title="Frame-rate cap" description="Target limit for the game (not applied in this preview)." value={fpsCap} onChange={setFpsCap} options={['Unlimited', '60 FPS', '120 FPS', '144 FPS', '240 FPS']}/><SettingSelect icon={<Cpu size={16}/>} title="Memory allocation" description="Initial RAM target for a future game profile." value={ram} onChange={setRam} options={['2 GB', '4 GB', '6 GB', '8 GB']}/></div><div className="settings-group"><div className="settings-heading"><HardDrive size={17}/><div><h3>Experience</h3><p>Personalize how Purrlix behaves.</p></div></div><SettingToggle icon={<Battery size={16}/>} title="Battery-friendly profile" description="Select the Battery Saver preset when enabled." checked={profile === 'Battery Saver'} onChange={checked => setProfile(checked ? 'Battery Saver' : 'Balanced')}/><SettingToggle icon={<Smartphone size={16}/>} title="Reduce motion" description="Tone down decorative interface animations." checked={reduceMotion} onChange={setReduceMotion}/><div className="key-setting"><div className="setting-icon"><Keyboard size={16}/></div><div className="setting-copy"><b>Quick settings shortcut</b><span>Open the in-game-style quick panel</span></div><kbd>RIGHT SHIFT</kbd></div></div><div className="account-notice"><ShieldCheck size={18}/><div><b>Account security</b><span>Only official Microsoft authentication will be supported. Never enter your password into an unofficial launcher form.</span></div></div></div></>}
        </div>
        <footer className="footer"><span> PURRLIX <i>·</i> DESKTOP LAUNCHER PREVIEW</span><span>MADE FOR YOUR NEXT WORLD <span className="footer-star">✦</span></span></footer>
      </main>

      {quickOpen && <><button className="overlay-scrim" aria-label="Close quick settings" onClick={() => setQuickOpen(false)}/><section className="quick-drawer" role="dialog" aria-modal="true" aria-label="Quick settings"><div className="drawer-head"><div><div className="eyebrow">QUICK ACCESS</div><h2>Make it <em>yours.</em></h2></div><button className="close-btn" onClick={() => setQuickOpen(false)} aria-label="Close"><X size={18}/></button></div><div className="drawer-hint"><Keyboard size={15}/> Press <kbd>RIGHT SHIFT</kbd> anytime to toggle this panel.</div><label className="drawer-label">PERFORMANCE PROFILE</label><div className="profile-options">{['Balanced', 'Max FPS', 'Battery Saver'].map((option, index) => <button key={option} className={`profile-option ${profile === option ? 'selected' : ''}`} onClick={() => setProfile(option)}><span className="profile-option-icon">{index === 0 ? <SlidersHorizontal size={16}/> : index === 1 ? <Zap size={16}/> : <Leaf size={16}/>}</span><span><b>{option}</b><small>{index === 0 ? 'A little of everything' : index === 1 ? 'Prioritize performance' : 'Reduce idle resource use'}</small></span>{profile === option && <Check size={16} className="option-check"/>}</button>)}</div><div className="drawer-divider"/><div className="drawer-setting"><div><b>Frame-rate target</b><span>Preference only in this preview</span></div><select value={fpsCap} onChange={event => setFpsCap(event.target.value)}><option>Unlimited</option><option>60 FPS</option><option>120 FPS</option><option>144 FPS</option><option>240 FPS</option></select></div><div className="drawer-setting"><div><b>Mods in profile</b><span>{installedCount} selected from catalog</span></div><button className="tiny-link" onClick={() => { setQuickOpen(false); setPage('Mods'); }}>Manage <span>↗</span></button></div><div className="drawer-bottom"><span><span className="status-dot"/> SETTINGS SAVED LOCALLY</span><button onClick={() => setQuickOpen(false)}>Done</button></div></section></>}
      {toast && <div className="toast"><span className="toast-mark"><CircleHelp size={15}/></span>{toast}<button onClick={() => setToast('')} aria-label="Dismiss"><X size={15}/></button></div>}
    </div>
  );
}

function SettingSelect({ icon, title, description, value, onChange, options }: { icon: React.ReactNode; title: string; description: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <div className="setting-row"><div className="setting-icon">{icon}</div><div className="setting-copy"><b>{title}</b><span>{description}</span></div><div className="setting-select"><select value={value} onChange={event => onChange(event.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select><ChevronDown size={14}/></div></div>;
}
function SettingToggle({ icon, title, description, checked, onChange }: { icon: React.ReactNode; title: string; description: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <div className="setting-row"><div className="setting-icon">{icon}</div><div className="setting-copy"><b>{title}</b><span>{description}</span></div><button className={`toggle ${checked ? 'on' : ''}`} aria-label={title} aria-pressed={checked} onClick={() => onChange(!checked)}><span/></button></div>;
}

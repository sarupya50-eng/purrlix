import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity, ChevronDown, CircleHelp, Compass, Download, Gamepad2, Home,
  Minus, Package, PanelLeftClose, Plus, Server, Settings, Shield, Shirt,
  Sparkles, Square, X, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type Page = 'Home' | 'Versions' | 'Mods' | 'Servers' | 'Skins' | 'Settings';
const navigation: { name: Page; icon: LucideIcon; eyebrow: string }[] = [
  { name: 'Home', icon: Home, eyebrow: 'YOUR PLAY SPACE' },
  { name: 'Versions', icon: Gamepad2, eyebrow: 'GAME INSTANCES' },
  { name: 'Mods', icon: Package, eyebrow: 'MODRINTH LIBRARY' },
  { name: 'Servers', icon: Server, eyebrow: 'MULTIPLAYER' },
  { name: 'Skins', icon: Shirt, eyebrow: 'PLAYER IDENTITY' },
  { name: 'Settings', icon: Settings, eyebrow: 'PREFERENCES' },
];

export default function App() {
  const [page, setPage] = useState<Page>('Home');
  const [profile, setProfile] = useState('Purrlix 1.21.1');
  const [toast, setToast] = useState('');
  const current = navigation.find(item => item.name === page) ?? navigation[0];

  const announce = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3500);
  };

  return <main className="app-shell">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/><div className="grain"/>
    <header className="titlebar">
      <div className="titlebar-brand"><span className="brand-glyph">p</span><span>PURRLIX <small>LAUNCHER</small></span></div>
      <div className="titlebar-drag" aria-hidden="true">Minecraft, made yours</div>
      <div className="titlebar-actions">
        <button aria-label="Minimize" onClick={() => window.purrlix?.window.minimize()}><Minus size={14}/></button>
        <button aria-label="Maximize" onClick={() => window.purrlix?.window.toggleMaximize()}><Square size={12}/></button>
        <button className="window-close" aria-label="Close" onClick={() => window.purrlix?.window.close()}><X size={15}/></button>
      </div>
    </header>

    <aside className="sidebar">
      <div className="side-section-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">{navigation.map(item => <button key={item.name} className={`nav-item ${page === item.name ? 'active' : ''}`} onClick={() => setPage(item.name)}>
        <item.icon size={18}/><span>{item.name}</span>{item.name === 'Mods' && <span className="nav-count">0</span>}
      </button>)}</nav>
      <div className="sidebar-bottom">
        <div className="sidebar-status"><span className="online-dot"/><div><b>CLIENT STATUS</b><span>Ready for setup</span></div></div>
        <button className="sidebar-help" onClick={() => announce('Purrlix is in early development. More launcher features are coming soon.')}><CircleHelp size={16}/> Help & feedback</button>
        <span className="version-label">PURRLIX PREVIEW <i>0.2.0</i></span>
      </div>
    </aside>

    <section className="workspace">
      <div className="topline"><div><span className="eyebrow">{current.eyebrow}</span><h1>{page}</h1></div>
        <div className="account-actions"><button className="icon-button" aria-label="What's new" onClick={() => announce('You are viewing the first Purrlix launcher preview.')}><Sparkles size={17}/></button><button className="account-button" onClick={() => announce('Account sign-in arrives in step 2.')}><span className="avatar">P</span><span className="account-label"><b>Guest</b><small>Sign in</small></span><ChevronDown size={14}/></button></div>
      </div>
      <div className="page-viewport"><AnimatePresence mode="wait"><motion.div key={page} className="page-content" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.18 }}>
        {page === 'Home' ? <HomePage profile={profile} setProfile={setProfile} onPlay={() => announce('Game installation and launch are coming in step 3.')} onCreate={() => setPage('Versions')}/> : <PlaceholderPage page={page} onAction={() => announce(`${page} management is coming in a later build step.`)}/>}
      </motion.div></AnimatePresence></div>
    </section>
    <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} role="status">{toast}</motion.div>}</AnimatePresence>
  </main>;
}

function HomePage({ profile, setProfile, onPlay, onCreate }: { profile: string; setProfile: (value: string) => void; onPlay: () => void; onCreate: () => void }) {
  return <div className="home-layout">
    <section className="hero-card">
      <div className="hero-art" aria-hidden="true"><div className="planet planet-back"/><div className="planet planet-main"/><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-star star-a"/><div className="hero-star star-b"/><div className="hero-star star-c"/><div className="hero-grid"/></div>
      <div className="hero-copy"><span className="hero-kicker"><span className="online-dot"/> A BETTER WAY TO PLAY</span><h2>Your next<br/><em>world awaits.</em></h2><p>A fresh home for Minecraft Java. Set up your profile, make it yours, and jump in.</p><div className="hero-pills"><span><Zap size={13}/> Performance ready</span><span><Shield size={13}/> Your profiles, your way</span></div></div>
      <div className="hero-version">JAVA EDITION <span>·</span> 1.21.1</div>
    </section>

    <div className="home-bottom">
      <section className="instance-card glass-card"><div className="section-heading"><div><span className="eyebrow">SELECTED INSTANCE</span><h3>Your setup</h3></div><button className="icon-button" aria-label="Manage versions" onClick={onCreate}><Plus size={17}/></button></div>
        <label className="select-label" htmlFor="instance-select">INSTANCE</label><div className="select-wrap"><Gamepad2 size={17}/><select id="instance-select" value={profile} onChange={event => setProfile(event.target.value)}><option>Purrlix 1.21.1</option><option>Vanilla 1.21.1</option><option>Performance 1.21.1</option></select><ChevronDown size={14}/></div>
        <div className="instance-meta"><span><i className="status-dot"/> NOT INSTALLED</span><span>Java Edition</span></div>
      </section>
      <section className="news-card glass-card"><div className="section-heading"><div><span className="eyebrow">FROM PURRLIX</span><h3>Welcome to your new launcher</h3></div><span className="news-icon"><Compass size={18}/></span></div><p>This is the first step: a new desktop shell and a place to manage your Minecraft setup. More features are on the way.</p><button className="text-action" onClick={onCreate}>Explore versions <span>→</span></button></section>
      <section className="play-panel"><div className="play-meta"><span className="ready-icon"><Activity size={15}/></span><div><b>Ready when you are</b><small>{profile} <span>·</span> not installed</small></div></div><button className="play-button" onClick={onPlay}><span className="play-triangle"/> PLAY <span className="play-arrow">→</span></button><div className="play-caption"><span>INSTALLATION REQUIRED</span><span>STEP 3</span></div></section>
    </div>
    <div className="home-footnote"><span><Download size={13}/> Install Minecraft and Fabric in one place</span><span>Launcher foundation preview <i>01 / 08</i></span></div>
  </div>;
}

function PlaceholderPage({ page, onAction }: { page: Page; onAction: () => void }) {
  const descriptions: Record<Page, string> = {
    Home: '', Versions: 'Create isolated Minecraft versions and profiles, then install Fabric or Forge.',
    Mods: 'Discover compatible mods and resource packs from Modrinth for your selected instance.',
    Servers: 'Keep your favorite multiplayer servers together and check their status.',
    Skins: 'Preview and manage your player look across supported accounts.',
    Settings: 'Fine-tune memory, Java, resolution, language, and launcher behavior.',
  };
  const icons: Record<Page, LucideIcon> = { Home, Versions: Gamepad2, Mods: Package, Servers: Server, Skins: Shirt, Settings };
  const Icon = icons[page];
  return <section className="coming-card glass-card"><div className="coming-icon"><Icon size={25}/></div><span className="eyebrow">PURRLIX LAUNCHER · IN DEVELOPMENT</span><h2>{page === 'Versions' ? 'Build your perfect setup.' : `${page}, your way.`}</h2><p>{descriptions[page]}</p><button className="secondary-action" onClick={onAction}>Coming in a later step <span>↗</span></button><div className="coming-decoration"><span/><span/><span/></div></section>;
}

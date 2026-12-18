import { useState, useEffect, useMemo } from 'react';
import {
  Command,
  Plus,
  Search,
  LayoutGrid,
  List,
  Download,
  Terminal,
  Sparkles,
  Check,
} from 'lucide-react';
import { INITIAL_URLS } from './data/urls';
import type { Category, SortOption, UrlItem, ViewMode } from './types';
import { UrlCard } from './components/UrlCard';
import { CommandPalette } from './components/CommandPalette';
import { AddUrlModal } from './components/AddUrlModal';

const STORAGE_KEY = 'urlhub_command_platform_v1';

const CATEGORIES: Category[] = [
  'All',
  'Web Apps',
  'Mobile Apps',
  'NPM Packages',
  'Portfolio & Career',
  'Content & Media',
];

export function App() {
  const [urls, setUrls] = useState<UrlItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as UrlItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_URLS;
  });

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('pinned');
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(urls));
    } catch {
      // ignore storage errors
    }
  }, [urls]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const handleLaunch = (item: UrlItem) => {
    window.open(item.url, '_blank', 'noopener,noreferrer');
    setUrls((prev) =>
      prev.map((u) =>
        u.id === item.id
          ? { ...u, visits: (u.visits || 0) + 1, lastVisited: new Date().toISOString() }
          : u
      )
    );
  };

  const handleCopy = async (url: string, title: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Copied ${title} URL`);
    } catch {
      showToast('Failed to copy URL');
    }
  };

  const handleTogglePin = (id: string) => {
    setUrls((prev) =>
      prev.map((u) => (u.id === id ? { ...u, pinned: !u.pinned } : u))
    );
  };

  const handleAddUrl = (newItem: UrlItem) => {
    setUrls((prev) => [newItem, ...prev]);
    showToast(`Added "${newItem.title}"`);
  };

  const handleDeleteUrl = (id: string) => {
    setUrls((prev) => prev.filter((u) => u.id !== id));
    showToast('Removed custom URL');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(urls, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'urlhub-backup.json';
    link.click();
    showToast('Exported URLHub backup');
  };

  const filteredUrls = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = urls.filter((item) => {
      const matchesCat = activeCategory === 'All' || item.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'pinned') {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.visits || 0) - (a.visits || 0);
      }
      if (sortBy === 'name') return a.title.localeCompare(b.title);
      if (sortBy === 'category') return a.category.localeCompare(b.category);
      if (sortBy === 'recent') {
        return (b.lastVisited || '').localeCompare(a.lastVisited || '');
      }
      return 0;
    });
  }, [urls, search, activeCategory, sortBy]);

  const totalLaunches = useMemo(
    () => urls.reduce((acc, u) => acc + (u.visits || 0), 0),
    [urls]
  );
  const pinnedCount = useMemo(() => urls.filter((u) => u.pinned).length, [urls]);

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '64px' }}>
      {/* Top Navbar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          backgroundColor: 'rgba(9, 9, 11, 0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 20px rgba(99, 102, 241, 0.35)',
              }}
            >
              <Terminal size={18} color="#fff" />
            </div>
            <div>
              <h1 style={{ fontSize: '17px', fontWeight: 700, letterSpacing: '-0.02em' }}>
                URLHub Command
              </h1>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Unified launchpad for your apps, packages &amp; platforms
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => setIsPaletteOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                borderRadius: '9px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-strong)',
                fontSize: '13px',
                color: 'var(--text-secondary)',
              }}
            >
              <Command size={14} />
              <span>Quick Command</span>
              <kbd
                style={{
                  fontSize: '11px',
                  padding: '2px 6px',
                  borderRadius: '5px',
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  color: 'var(--text-primary)',
                }}
              >
                ⌘K
              </kbd>
            </button>

            <button
              onClick={handleExport}
              title="Export JSON"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '9px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                fontSize: '13px',
                color: 'var(--text-secondary)',
              }}
            >
              <Download size={14} />
              Export
            </button>

            <button
              onClick={() => setIsAddOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '9px',
                backgroundColor: '#6366f1',
                fontSize: '13px',
                fontWeight: 600,
                color: '#fff',
              }}
            >
              <Plus size={15} />
              Add URL
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '1240px', margin: '0 auto', padding: '24px' }}>
        {/* Stats Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            marginBottom: '24px',
          }}
        >
          {[
            { label: 'Total Projects', value: urls.length, accent: '#6366f1' },
            { label: 'Pinned', value: pinnedCount, accent: '#10b981' },
            { label: 'Total Launches', value: totalLaunches, accent: '#06b6d4' },
            { label: 'Categories', value: CATEGORIES.length - 1, accent: '#f59e0b' },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '12px',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{stat.label}</span>
              <span style={{ fontSize: '20px', fontWeight: 700, color: stat.accent }}>
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* Controls: Search, Categories, Sort, View */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                flex: '1 1 280px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '10px 14px',
              }}
            >
              <Search size={16} color="#71717a" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by name, URL, platform, or tag..."
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                }}
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '10px 14px',
                fontSize: '13px',
                outline: 'none',
              }}
            >
              <option value="pinned">Sort: Pinned First</option>
              <option value="name">Sort: Name (A-Z)</option>
              <option value="category">Sort: Category</option>
              <option value="recent">Sort: Recently Launched</option>
            </select>

            <div
              style={{
                display: 'flex',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '4px',
              }}
            >
              <button
                onClick={() => setViewMode('grid')}
                title="Grid View"
                style={{
                  padding: '6px 10px',
                  borderRadius: '7px',
                  backgroundColor: viewMode === 'grid' ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: viewMode === 'grid' ? '#fff' : 'var(--text-muted)',
                }}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                title="List View"
                style={{
                  padding: '6px 10px',
                  borderRadius: '7px',
                  backgroundColor: viewMode === 'list' ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: viewMode === 'list' ? '#fff' : 'var(--text-muted)',
                }}
              >
                <List size={16} />
              </button>
            </div>
          </div>

          {/* Category Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '999px',
                    fontSize: '13px',
                    fontWeight: active ? 600 : 500,
                    backgroundColor: active ? '#6366f1' : 'var(--bg-card)',
                    color: active ? '#fff' : 'var(--text-secondary)',
                    border: active
                      ? '1px solid #6366f1'
                      : '1px solid var(--border-subtle)',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cards Grid / List */}
        {filteredUrls.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '64px 24px',
              backgroundColor: 'var(--bg-card)',
              borderRadius: '16px',
              border: '1px dashed var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
          >
            <Sparkles size={28} color="#6366f1" style={{ marginBottom: '12px' }} />
            <p style={{ fontSize: '15px', fontWeight: 500 }}>No matching URLs found</p>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Try clearing your search or switching categories.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                viewMode === 'grid' ? 'repeat(auto-fill, minmax(320px, 1fr))' : '1fr',
              gap: '16px',
            }}
          >
            {filteredUrls.map((item) => (
              <UrlCard
                key={item.id}
                item={item}
                viewMode={viewMode}
                onLaunch={handleLaunch}
                onCopy={handleCopy}
                onTogglePin={handleTogglePin}
                onDelete={item.isCustom ? handleDeleteUrl : undefined}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        urls={urls}
        onLaunch={handleLaunch}
        onCopy={handleCopy}
      />

      <AddUrlModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddUrl}
      />

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 60,
            backgroundColor: '#18181b',
            border: '1px solid rgba(99, 102, 241, 0.5)',
            color: '#fafafa',
            padding: '10px 16px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
          }}
        >
          <Check size={15} color="#10b981" />
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;

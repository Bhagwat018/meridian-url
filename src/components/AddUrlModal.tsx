import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { Category, UrlItem } from '../types';

interface AddUrlModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: UrlItem) => void;
}

const CATEGORIES: Exclude<Category, 'All'>[] = [
  'Web Apps',
  'Mobile Apps',
  'NPM Packages',
  'Portfolio & Career',
  'Content & Media',
];

const COLORS = ['#6366f1', '#10b981', '#06b6d4', '#f59e0b', '#ef4444', '#a855f7'];

export const AddUrlModal: React.FC<AddUrlModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Exclude<Category, 'All'>>('Web Apps');
  const [platform, setPlatform] = useState('Web');
  const [tagsInput, setTagsInput] = useState('');
  const [accentColor, setAccentColor] = useState(COLORS[0]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;

    const normalizedUrl = url.startsWith('http') ? url.trim() : `https://${url.trim()}`;
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onAdd({
      id: `custom-${Date.now()}`,
      title: title.trim(),
      url: normalizedUrl,
      description: description.trim() || `Custom project link for ${title.trim()}`,
      category,
      platform: platform.trim() || 'Web',
      tags: tags.length ? tags : [category],
      accentColor,
      pinned: false,
      visits: 0,
      isCustom: true,
    });

    setTitle('');
    setUrl('');
    setDescription('');
    setTagsInput('');
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    backgroundColor: '#18181b',
    border: '1px solid rgba(255,255,255,0.12)',
    fontSize: '14px',
    outline: 'none',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add new URL"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        backgroundColor: 'rgba(0,0,0,0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '480px',
          backgroundColor: '#121216',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: '16px',
          padding: '22px',
          boxShadow: '0 24px 64px rgba(0,0,0,0.65)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Add New URL to Command Hub</h2>
          <button onClick={onClose} style={{ color: '#71717a', padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '4px' }}>
              Project Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. My Awesome App"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '4px' }}>
              URL *
            </label>
            <input
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '4px' }}>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<Category, 'All'>)}
                style={inputStyle}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '4px' }}>
                Platform
              </label>
              <input
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                placeholder="Vercel, Play Store, npm..."
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '4px' }}>
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of what this project does..."
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '4px' }}>
              Tags (comma separated)
            </label>
            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="React, TypeScript, AI"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: '#a1a1aa', display: 'block', marginBottom: '6px' }}>
              Accent Color
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setAccentColor(c)}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: c,
                    border: accentColor === c ? '2px solid #fff' : '2px solid transparent',
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '9px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                color: '#a1a1aa',
                backgroundColor: 'rgba(255,255,255,0.06)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: '#6366f1',
                color: '#fff',
              }}
            >
              Add URL
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

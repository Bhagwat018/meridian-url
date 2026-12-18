import React from 'react';
import { ExternalLink, Copy, Pin, Trash2, Globe, Smartphone, Package, Video, Briefcase } from 'lucide-react';
import type { UrlItem, ViewMode } from '../types';

interface UrlCardProps {
  item: UrlItem;
  viewMode: ViewMode;
  onLaunch: (item: UrlItem) => void;
  onCopy: (url: string, title: string) => void;
  onTogglePin: (id: string) => void;
  onDelete?: (id: string) => void;
}

const CategoryIcon: React.FC<{ category: UrlItem['category']; color: string }> = ({
  category,
  color,
}) => {
  const props = { size: 16, color };
  switch (category) {
    case 'Mobile Apps':
      return <Smartphone {...props} />;
    case 'NPM Packages':
      return <Package {...props} />;
    case 'Content & Media':
      return <Video {...props} />;
    case 'Portfolio & Career':
      return <Briefcase {...props} />;
    default:
      return <Globe {...props} />;
  }
};

export const UrlCard: React.FC<UrlCardProps> = ({
  item,
  viewMode,
  onLaunch,
  onCopy,
  onTogglePin,
  onDelete,
}) => {
  const isList = viewMode === 'list';

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-card)',
        border: item.pinned
          ? `1px solid ${item.accentColor}55`
          : '1px solid var(--border-subtle)',
        borderRadius: '14px',
        padding: isList ? '14px 18px' : '18px',
        display: 'flex',
        flexDirection: isList ? 'row' : 'column',
        alignItems: isList ? 'center' : 'stretch',
        justifyContent: 'space-between',
        gap: isList ? '16px' : '12px',
        transition: 'transform 0.15s ease, border-color 0.15s ease, background-color 0.15s ease',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--bg-card-hover)';
        e.currentTarget.style.borderColor = item.pinned
          ? `${item.accentColor}88`
          : 'var(--border-strong)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--bg-card)';
        e.currentTarget.style.borderColor = item.pinned
          ? `${item.accentColor}55`
          : 'var(--border-subtle)';
      }}
    >
      {/* Top / Left */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                backgroundColor: `${item.accentColor}1f`,
                border: `1px solid ${item.accentColor}40`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CategoryIcon category={item.category} color={item.accentColor} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3
                style={{
                  fontSize: '15px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {item.title}
              </h3>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {item.platform} · {item.category}
              </span>
            </div>
          </div>

          {!isList && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
              <button
                onClick={() => onTogglePin(item.id)}
                title={item.pinned ? 'Unpin' : 'Pin to top'}
                style={{
                  padding: '6px',
                  borderRadius: '7px',
                  color: item.pinned ? item.accentColor : 'var(--text-muted)',
                  backgroundColor: item.pinned ? `${item.accentColor}18` : 'transparent',
                }}
              >
                <Pin size={14} />
              </button>
              {item.isCustom && onDelete && (
                <button
                  onClick={() => onDelete(item.id)}
                  title="Delete custom URL"
                  style={{
                    padding: '6px',
                    borderRadius: '7px',
                    color: '#ef4444',
                  }}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          )}
        </div>

        <p
          style={{
            fontSize: '13px',
            color: 'var(--text-secondary)',
            display: '-webkit-box',
            WebkitLineClamp: isList ? 1 : 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.45,
          }}
        >
          {item.description}
        </p>

        {!isList && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '2px' }}>
            {item.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: '11px',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  color: 'var(--text-secondary)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom / Right Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          paddingTop: isList ? 0 : '10px',
          borderTop: isList ? 'none' : '1px solid var(--border-subtle)',
          flexShrink: 0,
        }}
      >
        {!isList && (
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            {item.visits ? `${item.visits} launches` : 'Ready'}
          </span>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto' }}>
          {isList && (
            <button
              onClick={() => onTogglePin(item.id)}
              title={item.pinned ? 'Unpin' : 'Pin to top'}
              style={{
                padding: '7px',
                borderRadius: '8px',
                color: item.pinned ? item.accentColor : 'var(--text-muted)',
                backgroundColor: item.pinned ? `${item.accentColor}18` : 'rgba(255,255,255,0.04)',
              }}
            >
              <Pin size={14} />
            </button>
          )}
          <button
            onClick={() => onCopy(item.url, item.title)}
            aria-label={`Copy ${item.title} URL`}
            title="Copy URL"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              minHeight: '38px',
              padding: '7px 12px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              backgroundColor: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Copy size={13} />
            Copy
          </button>
          <button
            onClick={() => onLaunch(item)}
            aria-label={`Launch ${item.title}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              minHeight: '38px',
              padding: '7px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#ffffff',
              backgroundColor: item.accentColor,
            }}
          >
            Launch
            <ExternalLink size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};

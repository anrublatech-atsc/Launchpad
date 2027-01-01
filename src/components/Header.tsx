import { Link2 } from 'lucide-react';
import type { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenLinkSettings: () => void;
  isExternallyLinked: boolean;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'storefronts', label: 'Websites' },
  { id: 'desk', label: 'Owner Desk' },
  { id: 'proof', label: 'Proof Report' },
  { id: 'todo', label: 'To-Do Plan' },
  { id: 'directory', label: 'Directory' },
];

export function Header({
  activeView,
  onChangeView,
  onOpenLinkSettings,
  isExternallyLinked,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F6F7F4]/95 backdrop-blur-sm border-b border-[#DFE4DC]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('storefronts')}
          className="font-display text-xl font-bold tracking-tight text-[#141916] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#135D3B]"
        >
          Point 14 Sites
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#135D3B] ${
                  isActive
                    ? 'text-[#141916]'
                    : 'text-[#525C56] hover:text-[#141916]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#135D3B]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onOpenLinkSettings}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#135D3B] hover:bg-[#0E472D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#135D3B]"
        >
          <Link2 className="w-4 h-4" strokeWidth={1.8} />
          <span>{isExternallyLinked ? 'TriniCart Linked' : 'Link TriniCart'}</span>
        </button>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#DFE4DC] bg-[#F6F7F4] overflow-x-auto"
      >
        <div className="flex items-center gap-1 px-3 py-1.5 min-w-max">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#141916] border border-[#DFE4DC]'
                    : 'text-[#525C56]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

'use client';

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  COMPONENT_CATALOG,
  COMPONENT_CATEGORIES,
  type ComponentCatalogItem,
} from '@/lib/componentsCatalog';
import { COMPONENT_CHEATSHEET } from '@/data/glossary';
import type { ComponentType } from '@/lib/grading/types';
import { ComponentIcon } from '@/components/ui/ComponentIcon';
import { cn } from '@/lib/utils';

interface ComponentPaletteProps {
  onQuickAdd: (type: ComponentType) => void;
  recommendedTypes?: ComponentType[];
}

export function ComponentPalette({ onQuickAdd, recommendedTypes }: ComponentPaletteProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [filter, setFilter] = useState('');
  const [helpType, setHelpType] = useState<ComponentType | null>(null);
  const [showAllBlocks, setShowAllBlocks] = useState(!recommendedTypes || recommendedTypes.length === 0);

  const handleDragStart = (event: React.DragEvent, item: ComponentCatalogItem) => {
    event.dataTransfer.setData('application/sysmis-component', item.type);
    event.dataTransfer.effectAllowed = 'move';
  };

  if (collapsed) {
    return (
      <div className="flex shrink-0 flex-col border-r border-slate-800/80 bg-[#0E1118] p-1.5">
        <button
          onClick={() => setCollapsed(false)}
          className="flex items-center justify-center rounded-lg border border-slate-800 bg-[#141822] p-2 text-slate-300 transition hover:border-indigo-500/60 hover:text-white"
          title="Open building blocks palette"
          aria-label="Open building blocks palette"
        >
          <ChevronRight className="h-3.5 w-3.5 text-indigo-400" />
        </button>
      </div>
    );
  }

  const q = filter.trim().toLowerCase();
  const helpItem = helpType
    ? COMPONENT_CATALOG.find((c) => c.type === helpType) ?? null
    : null;
  const helpSheet = helpType ? COMPONENT_CHEATSHEET[helpType] : null;

  return (
    <aside className="relative flex h-full w-52 shrink-0 flex-col overflow-hidden border-r border-slate-800/85 bg-[#0F121A]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
          Building Blocks
        </span>
        <button
          onClick={() => setCollapsed(true)}
          className="rounded p-0.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
          title="Collapse palette"
          aria-label="Collapse palette"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Filter */}
      <div className="border-b border-slate-800/70 px-2.5 py-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
          <input
            id="palette-filter"
            name="palette-filter"
            aria-label="Filter building blocks"
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Find a block..."
            className="w-full rounded-lg border border-slate-800 bg-[#0B0D12] py-1.5 pl-6 pr-2 text-[11px] text-slate-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Help Cheat-Sheet Panel (when `?` is clicked) */}
      {helpItem && helpSheet && (
        <div className="border-b border-indigo-500/35 bg-[#151A28] p-2.5 text-[11px] leading-snug">
          <div className="mb-1.5 flex items-center justify-between gap-1">
            <span className="font-semibold text-indigo-200">{helpItem.label}</span>
            <button
              type="button"
              onClick={() => setHelpType(null)}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close block help"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <p className="text-slate-200">{helpSheet.what}</p>
          <p className="mt-1.5 flex items-start gap-1 rounded-md bg-amber-500/10 p-1.5 text-[10.5px] text-amber-200">
            <Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
            <span>{helpSheet.analogy}</span>
          </p>
          <p className="mt-1.5 text-[10.5px] text-emerald-300">
            <strong>Use when:</strong> {helpSheet.useWhen}
          </p>
          <p className="mt-1 text-[10.5px] text-slate-400">
            <strong>Tip:</strong> {helpSheet.avoidConfusion}
          </p>
        </div>
      )}

      {/* Categorized Draggable List */}
      <div className="flex-1 space-y-3 overflow-y-auto px-2 py-2">
        {!showAllBlocks && recommendedTypes && recommendedTypes.length > 0 && !q ? (
          <div>
            <div className="mb-1.5 px-1 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-emerald-400">
              Needed For This Problem ({recommendedTypes.length})
            </div>
            <div className="space-y-1">
              {COMPONENT_CATALOG.filter((item) => recommendedTypes.includes(item.type)).map((item) => {
                const isHelpOpen = helpType === item.type;
                return (
                  <div
                    key={item.type}
                    draggable
                    onDragStart={(e) => handleDragStart(e, item)}
                    onClick={() => onQuickAdd(item.type)}
                    title={`${item.description} — Drag onto canvas or click to add`}
                    className={cn(
                      'group flex cursor-grab items-center gap-2 rounded-lg border px-2 py-2 transition-all active:cursor-grabbing',
                      isHelpOpen
                        ? 'border-indigo-400/50 bg-indigo-500/15'
                        : 'border-slate-800/80 bg-[#151923]/90 hover:border-indigo-400/45 hover:bg-[#1B202C]'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border',
                        item.borderClass,
                        item.bgClass,
                        item.textClass
                      )}
                    >
                      <ComponentIcon type={item.type} className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11.5px] font-medium text-slate-100 group-hover:text-white">
                        {item.shortLabel}
                      </div>
                      <div className="truncate font-mono text-[9px] text-slate-400">
                        {item.defaultSublabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      draggable={false}
                      onMouseDown={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                      onDragStart={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setHelpType((prev) => (prev === item.type ? null : item.type));
                      }}
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition',
                        isHelpOpen
                          ? 'bg-indigo-500/25 text-indigo-200 ring-1 ring-indigo-400/40'
                          : 'text-slate-500 hover:bg-slate-800 hover:text-indigo-300'
                      )}
                      title={`Explain ${item.label} in plain English`}
                      aria-label={`Explain ${item.label}`}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowAllBlocks(true)}
              className="mt-3 w-full rounded-lg border border-slate-800 bg-[#0D1017] py-1.5 text-[11px] font-medium text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
            >
              Show all {COMPONENT_CATALOG.length} blocks
            </button>
          </div>
        ) : (
          <>
            {recommendedTypes && recommendedTypes.length > 0 && !q && (
              <button
                type="button"
                onClick={() => setShowAllBlocks(false)}
                className="w-full rounded-lg border border-emerald-500/25 bg-emerald-500/8 py-1.5 text-[10.5px] font-medium text-emerald-300 transition hover:bg-emerald-500/15"
              >
                Focus on {recommendedTypes.length} needed blocks
              </button>
            )}
            {COMPONENT_CATEGORIES.map((category) => {
          const items = COMPONENT_CATALOG.filter((item) => {
            if (item.category !== category.id) return false;
            if (!q) return true;
            return (
              item.label.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q) ||
              item.defaultSublabel.toLowerCase().includes(q)
            );
          });
          if (items.length === 0) return null;

          return (
            <div key={category.id}>
              <div className="mb-1.5 px-1 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-slate-500">
                {category.label}
              </div>
              <div className="space-y-1">
                {items.map((item) => {
                  const isHelpOpen = helpType === item.type;
                  return (
                    <div
                      key={item.type}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item)}
                      onClick={() => onQuickAdd(item.type)}
                      title={`${item.description} — Drag onto canvas or click to add`}
                      className={cn(
                        'group flex cursor-grab items-center gap-2 rounded-lg border px-2 py-1.5 transition-all active:cursor-grabbing',
                        isHelpOpen
                          ? 'border-indigo-400/50 bg-indigo-500/15'
                          : 'border-slate-800/75 bg-[#151923]/80 hover:border-indigo-400/45 hover:bg-[#1B202C]'
                      )}
                    >
                      <div
                        className={cn(
                          'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border',
                          item.borderClass,
                          item.bgClass,
                          item.textClass
                        )}
                      >
                        <ComponentIcon type={item.type} className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11px] font-medium text-slate-200 group-hover:text-white">
                          {item.shortLabel}
                        </div>
                        <div className="truncate font-mono text-[9px] text-slate-500">
                          {item.defaultSublabel}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <Plus className="h-3 w-3 text-indigo-400 opacity-0 transition-opacity group-hover:opacity-100" />
                        <button
                          type="button"
                          draggable={false}
                          onMouseDown={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                          onDragStart={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setHelpType((prev) => (prev === item.type ? null : item.type));
                          }}
                          className={cn(
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition',
                            isHelpOpen
                              ? 'bg-indigo-500/25 text-indigo-200 ring-1 ring-indigo-400/40'
                              : 'text-slate-500 hover:bg-slate-800 hover:text-indigo-300'
                          )}
                          title={`Explain ${item.label} in plain English`}
                          aria-label={`Explain ${item.label}`}
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
          </>
        )}
      </div>

      <div className="border-t border-slate-800/80 bg-[#0D1017] px-2.5 py-2 text-center text-[10px] text-slate-500">
        Click <span className="font-semibold text-indigo-400">?</span> on any block for an analogy
      </div>
    </aside>
  );
}

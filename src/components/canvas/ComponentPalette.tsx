'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, GripVertical, Plus, Search } from 'lucide-react';
import {
  COMPONENT_CATALOG,
  COMPONENT_CATEGORIES,
  type ComponentCatalogItem,
} from '@/lib/componentsCatalog';
import type { ComponentType } from '@/lib/grading/types';
import { ComponentIcon } from '@/components/ui/ComponentIcon';
import { cn } from '@/lib/utils';

interface ComponentPaletteProps {
  onQuickAdd: (type: ComponentType) => void;
}

export function ComponentPalette({ onQuickAdd }: ComponentPaletteProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [filter, setFilter] = useState('');

  const handleDragStart = (event: React.DragEvent, item: ComponentCatalogItem) => {
    event.dataTransfer.setData('application/sysmis-component', item.type);
    event.dataTransfer.effectAllowed = 'move';
  };

  if (collapsed) {
    return (
      <div className="absolute left-3 top-3 z-20">
        <button
          onClick={() => setCollapsed(false)}
          className="flex items-center gap-1.5 rounded-lg border border-zinc-700/90 bg-[#121216]/95 px-2.5 py-2 text-xs font-medium text-zinc-200 shadow-xl backdrop-blur-md transition hover:border-indigo-500/60 hover:text-white"
          title="Open component palette"
        >
          <ChevronRight className="h-3.5 w-3.5 text-indigo-400" />
          <span>Components</span>
        </button>
      </div>
    );
  }

  const q = filter.trim().toLowerCase();

  return (
    <aside className="absolute bottom-3 left-3 top-3 z-20 flex w-56 flex-col overflow-hidden rounded-xl border border-zinc-800/90 bg-[#111115]/95 shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
          Components
        </span>
        <button
          onClick={() => setCollapsed(true)}
          className="rounded p-0.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
          title="Collapse palette"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Filter */}
      <div className="border-b border-zinc-800/70 px-2.5 py-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter nodes..."
            className="w-full rounded-md border border-zinc-800 bg-[#0A0A0E] py-1 pl-6 pr-2 text-[11px] text-zinc-200 placeholder:text-zinc-600 focus:border-indigo-500/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Categorized Draggable List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-3">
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
              <div className="mb-1.5 px-1 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-zinc-500">
                {category.label}
              </div>
              <div className="space-y-1">
                {items.map((item) => (
                  <div
                    key={item.type}
                    draggable
                    onDragStart={(e) => handleDragStart(e, item)}
                    onClick={() => onQuickAdd(item.type)}
                    title={`${item.description} — Drag onto canvas or click to add`}
                    className="group flex cursor-grab items-center gap-2 rounded-lg border border-zinc-800/75 bg-[#16161C]/80 px-2 py-1.5 transition-all hover:border-indigo-500/45 hover:bg-[#1C1C24] active:cursor-grabbing"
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
                      <div className="truncate text-[11px] font-medium text-zinc-200 group-hover:text-white">
                        {item.shortLabel}
                      </div>
                      <div className="truncate font-mono text-[9px] text-zinc-500">
                        {item.defaultSublabel}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center text-zinc-600">
                      <Plus className="hidden h-3 w-3 text-indigo-400 group-hover:block" />
                      <GripVertical className="h-3 w-3 group-hover:hidden" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-zinc-800/80 bg-[#0D0D11] px-2.5 py-1.5 text-center font-mono text-[9.5px] text-zinc-500">
        Drag or click to add · Click node to edit
      </div>
    </aside>
  );
}

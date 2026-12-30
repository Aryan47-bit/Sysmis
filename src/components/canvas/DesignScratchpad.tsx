'use client';

import React, { useState } from 'react';
import { Calculator, ChevronDown, ChevronUp, Code2, Database } from 'lucide-react';
import type { ScratchpadState } from '@/lib/grading/types';
import { cn } from '@/lib/utils';

interface DesignScratchpadProps {
  scratchpad: ScratchpadState;
  problemTitle: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onChangeField: (field: keyof ScratchpadState, value: string) => void;
}

type TabKey = keyof ScratchpadState;

const TABS: Array<{
  key: TabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  placeholder: string;
}> = [
  {
    key: 'capacityMath',
    label: 'Capacity Math',
    icon: Calculator,
    placeholder: `# Back-of-the-Envelope Estimates\n- DAU: ...\n- Peak Read QPS / Write QPS: ...\n- Storage (5 years): ...\n- Cache RAM (80/20 rule): ...`,
  },
  {
    key: 'apiContracts',
    label: 'API Contracts',
    icon: Code2,
    placeholder: `# REST / gRPC / WebSocket Endpoints\nPOST /api/v1/resource\n  Request:  { ... }\n  Response: 201 Created -> { ... }\n\nGET /api/v1/resource/:id\n  Response: 200 OK / 302 Found / 429 Too Many Requests`,
  },
  {
    key: 'dataModel',
    label: 'Data Model',
    icon: Database,
    placeholder: `# Schema & Partitioning\nCREATE TABLE items (\n  id VARCHAR(16) PRIMARY KEY, -- Shard key\n  created_at TIMESTAMP,\n  ...\n);`,
  },
];

function wordCount(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

export function DesignScratchpad({
  scratchpad,
  problemTitle,
  collapsed,
  onToggleCollapse,
  onChangeField,
}: DesignScratchpadProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('apiContracts');
  const tabMeta = TABS.find((t) => t.key === activeTab) ?? TABS[0];
  const totalWords =
    wordCount(scratchpad.capacityMath) +
    wordCount(scratchpad.apiContracts) +
    wordCount(scratchpad.dataModel);

  return (
    <div className="flex h-full flex-col bg-[#0C0C10]">
      {/* Tab Bar Header */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-zinc-800/90 bg-[#101014] px-2">
        <div className="flex items-center gap-0.5 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key && !collapsed;
            const wc = wordCount(scratchpad[tab.key]);
            return (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
                  if (collapsed) onToggleCollapse();
                }}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition whitespace-nowrap',
                  active
                    ? 'bg-zinc-800/90 text-zinc-100'
                    : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
                )}
              >
                <Icon className={cn('h-3 w-3', active ? 'text-indigo-400' : 'text-zinc-500')} />
                <span>{tab.label}</span>
                {wc > 0 && (
                  <span className="rounded bg-zinc-900 px-1 py-0.5 font-mono text-[9px] text-emerald-400">
                    {wc}w
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0 pr-1">
          <span className="hidden font-mono text-[10px] text-zinc-600 sm:inline">
            {totalWords} words · autosaved
          </span>
          <button
            onClick={onToggleCollapse}
            className="flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
            title={collapsed ? 'Expand scratchpad' : 'Collapse scratchpad'}
          >
            {collapsed ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Text Editor */}
      {!collapsed && (
        <div className="relative flex-1 min-h-0">
          <textarea
            id={`scratchpad-${activeTab}`}
            name={`scratchpad-${activeTab}`}
            aria-label={tabMeta.label}
            value={scratchpad[activeTab]}
            onChange={(e) => onChangeField(activeTab, e.target.value)}
            placeholder={`${tabMeta.placeholder}\n\n# Notes for: ${problemTitle}`}
            spellCheck={false}
            className="h-full w-full resize-none bg-[#0A0A0D] px-4 py-2.5 font-mono text-[12px] leading-relaxed text-zinc-200 placeholder:text-zinc-700 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}

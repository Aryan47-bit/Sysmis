'use client';

import React, { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { AlertTriangle, FileText } from 'lucide-react';
import type { SystemFlowNode } from '@/lib/grading/types';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { ComponentIcon } from '@/components/ui/ComponentIcon';
import { cn } from '@/lib/utils';

function CustomSystemNodeInner({ data, selected }: NodeProps<SystemFlowNode>) {
  const meta =
    COMPONENT_CATALOG_MAP[data.componentType] ?? COMPONENT_CATALOG_MAP.app_server;
  const isBottleneck = data.status === 'bottleneck';
  const isHealthy = data.status === 'healthy';
  const tags = Array.isArray(data.tags) ? data.tags : [];
  const hasNotes = typeof data.notes === 'string' && data.notes.trim().length > 0;

  return (
    <div className="relative">
      {/* Latency / Status Badge for Bottleneck or Healthy States */}
      {data.latencyBadge && (
        <div
          className={cn(
            'absolute -top-3.5 right-2 z-20 inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide shadow-md whitespace-nowrap',
            isBottleneck
              ? 'border-rose-500/70 bg-rose-950/95 text-rose-200 animate-pulse'
              : isHealthy
              ? 'border-emerald-500/60 bg-emerald-950/95 text-emerald-300'
              : 'border-indigo-500/50 bg-indigo-950/95 text-indigo-200'
          )}
        >
          {isBottleneck && <AlertTriangle className="h-2.5 w-2.5 text-rose-400" />}
          <span>{data.latencyBadge}</span>
        </div>
      )}

      {/* Handles */}
      <Handle
        id="left"
        type="target"
        position={Position.Left}
        className="!-left-[5px]"
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="!-right-[5px]"
      />
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        className="!-top-[5px]"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="!-bottom-[5px]"
      />

      {/* Node Card */}
      <div
        className={cn(
          'sysmis-node-card min-w-[152px] max-w-[205px] rounded-xl border bg-[#121217]/95 px-3 py-2.5 backdrop-blur-sm transition-all',
          isBottleneck
            ? 'border-rose-500/80 bg-[#1B1013]/95 animate-pulse-bottleneck'
            : isHealthy
            ? 'border-emerald-500/55 bg-[#0F1714]/95 animate-glow-healthy'
            : selected
            ? 'border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.28)]'
            : 'border-zinc-700/85 hover:border-zinc-500/90 shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
        )}
      >
        <div className="flex items-start gap-2.5">
          <div
            className={cn(
              'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border',
              isBottleneck
                ? 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                : isHealthy
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : cn(meta.borderClass, meta.bgClass, meta.textClass)
            )}
          >
            <ComponentIcon type={data.componentType} className="h-3.5 w-3.5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[12px] font-semibold leading-tight text-zinc-100">
                {data.label}
              </span>
              {hasNotes && (
                <span
                  title="Has design notes"
                  className="shrink-0 text-indigo-400"
                >
                  <FileText className="h-3 w-3" />
                </span>
              )}
            </div>
            <div
              className={cn(
                'mt-0.5 truncate font-mono text-[10px] leading-tight',
                isBottleneck ? 'text-rose-300/90' : 'text-zinc-400'
              )}
            >
              {data.sublabel || meta.defaultSublabel}
            </div>
          </div>
        </div>

        {/* Config Tags */}
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1 border-t border-zinc-800/80 pt-1.5">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded border border-zinc-700/70 bg-zinc-900/90 px-1.5 py-0.5 font-mono text-[9px] font-medium text-zinc-300"
              >
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="rounded border border-zinc-800 bg-zinc-900 px-1 py-0.5 font-mono text-[9px] text-zinc-500">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export const CustomSystemNode = memo(CustomSystemNodeInner);

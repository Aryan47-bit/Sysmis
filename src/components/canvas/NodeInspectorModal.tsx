'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X, Tag, FileText, Check } from 'lucide-react';
import type { SystemFlowNode, SystemNodeData } from '@/lib/grading/types';
import { COMPONENT_CATALOG_MAP, GLOBAL_CONFIG_TAGS } from '@/lib/componentsCatalog';
import { ComponentIcon } from '@/components/ui/ComponentIcon';
import { cn } from '@/lib/utils';

interface NodeInspectorModalProps {
  node: SystemFlowNode | null;
  onClose: () => void;
  onSave: (nodeId: string, patch: Partial<SystemNodeData>) => void;
  onDelete: (nodeId: string) => void;
}

export function NodeInspectorModal({
  node,
  onClose,
  onSave,
  onDelete,
}: NodeInspectorModalProps) {
  const [label, setLabel] = useState('');
  const [sublabel, setSublabel] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [customTag, setCustomTag] = useState('');

  useEffect(() => {
    if (!node) return;
    setLabel(node.data.label ?? '');
    setSublabel(node.data.sublabel ?? '');
    setTags(Array.isArray(node.data.tags) ? [...node.data.tags] : []);
    setNotes(node.data.notes ?? '');
    setCustomTag('');
  }, [node]);

  if (!node) return null;

  const meta =
    COMPONENT_CATALOG_MAP[node.data.componentType] ?? COMPONENT_CATALOG_MAP.app_server;

  const suggestedChips = Array.from(
    new Set([...meta.suggestedTags, ...GLOBAL_CONFIG_TAGS])
  ).slice(0, 14);

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    const trimmed = customTag.trim();
    if (!trimmed) return;
    if (!tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
    }
    setCustomTag('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(node.id, {
      label: label.trim() || meta.label,
      sublabel: sublabel.trim() || meta.defaultSublabel,
      tags,
      notes,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-700/90 bg-[#111115] shadow-2xl animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-[#0D0D11] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg border',
                meta.borderClass,
                meta.bgClass,
                meta.textClass
              )}
            >
              <ComponentIcon type={node.data.componentType} className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                Inspect {meta.label}
              </h2>
              <p className="font-mono text-[10.5px] text-zinc-500">
                Configure metadata parsed by the grading engine
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
            aria-label="Close inspector"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="inspector-node-label" className="mb-1 block text-[11px] font-medium text-zinc-400">
                Node Label
              </label>
              <input
                id="inspector-node-label"
                name="nodeLabel"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder={meta.label}
                className="w-full rounded-lg border border-zinc-800 bg-[#0A0A0E] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none focus:ring-1 focus:ring-indigo-500/35"
              />
            </div>
            <div>
              <label htmlFor="inspector-node-sublabel" className="mb-1 block text-[11px] font-medium text-zinc-400">
                Role / Sublabel
              </label>
              <input
                id="inspector-node-sublabel"
                name="nodeSublabel"
                type="text"
                value={sublabel}
                onChange={(e) => setSublabel(e.target.value)}
                placeholder={meta.defaultSublabel}
                className="w-full rounded-lg border border-zinc-800 bg-[#0A0A0E] px-3 py-2 font-mono text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none focus:ring-1 focus:ring-indigo-500/35"
              />
            </div>
          </div>

          {/* Configuration Tags */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
              <Tag className="h-3 w-3 text-indigo-400" />
              Configuration Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {suggestedChips.map((chip) => {
                const active = tags.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleTag(chip)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10.5px] transition',
                      active
                        ? 'border-indigo-500/60 bg-indigo-500/20 text-indigo-200'
                        : 'border-zinc-800 bg-[#0D0D11] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    )}
                  >
                    {active && <Check className="h-2.5 w-2.5 text-indigo-300" />}
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* Active custom tags */}
            {tags.some((t) => !suggestedChips.includes(t)) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags
                  .filter((t) => !suggestedChips.includes(t))
                  .map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10.5px] text-emerald-200"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() => toggleTag(t)}
                        className="text-emerald-300 hover:text-white"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
              </div>
            )}

            <div className="mt-2 flex gap-2">
              <input
                id="inspector-custom-tag"
                name="customTag"
                aria-label="Add custom configuration tag"
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomTag();
                  }
                }}
                placeholder="Add custom tag (e.g., SET NX EX 600, Base62)..."
                className="flex-1 rounded-lg border border-zinc-800 bg-[#0A0A0E] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomTag}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:bg-zinc-700"
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
            </div>
          </div>

          {/* Design Notes */}
          <div>
            <label htmlFor="inspector-design-notes" className="mb-1 flex items-center justify-between text-[11px] font-medium text-zinc-400">
              <span className="flex items-center gap-1.5">
                <FileText className="h-3 w-3 text-emerald-400" />
                Design Notes
              </span>
              <span className="font-mono text-[10px] text-zinc-500">
                Graded for key concepts
              </span>
            </label>
            <textarea
              id="inspector-design-notes"
              name="designNotes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Explain sharding key, eviction policy, TTL, locking strategy, fail-open behavior, or consistency guarantees..."
              className="w-full resize-none rounded-lg border border-zinc-800 bg-[#0A0A0E] p-3 font-mono text-[11.5px] leading-relaxed text-zinc-200 placeholder:text-zinc-600 focus:border-indigo-500/60 focus:outline-none focus:ring-1 focus:ring-indigo-500/35"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between border-t border-zinc-800 pt-3.5">
            <button
              type="button"
              onClick={() => {
                onDelete(node.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Node
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

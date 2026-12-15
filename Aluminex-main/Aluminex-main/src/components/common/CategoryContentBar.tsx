"use client";

import React, { useState } from "react";
import { Plus, FolderOpen } from "lucide-react";
import { ContentCategory, MyContentItem, CATEGORY_LABELS, ensureLoggedIn } from "@/lib/userContent";
import { ContentFormModal } from "@/components/modals/ContentFormModal";
import { MyContentModal } from "@/components/modals/MyContentModal";

interface Props {
  category: ContentCategory;
  /** label for the Add button; omit with showAdd=false when the page already has its own Add button */
  addLabel?: string;
  showAdd?: boolean;
  className?: string;
}

/**
 * Add + "My submissions" buttons for one category. Both require a login (opens Log In / Create Account when needed).
 * "My submissions" lists the user's own items with Edit and Delete.
 */
export const CategoryContentBar: React.FC<Props> = ({ category, addLabel, showAdd = true, className = "" }) => {
  const [formOpen, setFormOpen] = useState(false);
  const [mineOpen, setMineOpen] = useState(false);
  const [editing, setEditing] = useState<MyContentItem | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <>
      <div className={`flex flex-wrap items-center justify-center gap-3 ${className}`}>
        {showAdd && (
          <button
            type="button"
            onClick={() => {
              if (!ensureLoggedIn()) return;
              setEditing(null);
              setFormOpen(true);
            }}
            className="px-5 py-2.5 rounded-2xl bg-[#202938] hover:bg-[#3157A4] text-white text-xs sm:text-sm font-bold shadow-md flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#14213D]" />
            <span>{addLabel || `Add to ${CATEGORY_LABELS[category]}`}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (!ensureLoggedIn()) return;
            setMineOpen(true);
          }}
          className="px-5 py-2.5 rounded-2xl bg-white hover:bg-[#F7F9FC] text-[#202938] border border-[#CBD5E1] text-xs sm:text-sm font-bold shadow-2xs flex items-center gap-2 transition-colors cursor-pointer"
        >
          <FolderOpen className="w-4 h-4 text-[#3157A4]" />
          <span>My submissions</span>
        </button>
      </div>

      <ContentFormModal
        isOpen={formOpen}
        category={category}
        editing={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => setRefreshKey((k) => k + 1)}
      />
      <MyContentModal
        isOpen={mineOpen}
        category={category}
        refreshKey={refreshKey}
        onClose={() => setMineOpen(false)}
        onEdit={(item) => {
          setEditing(item);
          setFormOpen(true);
        }}
      />
    </>
  );
};

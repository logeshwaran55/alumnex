"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Building2,
  Plus,
  Trash2,
  Check,
  RotateCcw,
  Tag,
  SlidersHorizontal,
  Layers,
  Sparkles,
  School,
  GraduationCap,
} from "lucide-react";
import { InstitutionCategory } from "@/types/alumnex";
import { InstitutionItem } from "@/data/mockData";
import {
  getStoredInstitutionCategories,
  saveStoredInstitutionCategories,
  addStoredInstitutionCategory,
  updateStoredInstitutionCategory,
  deleteStoredInstitutionCategory,
  getStoredInstitutions,
  saveStoredInstitutions,
  updateStoredInstitution,
  DEFAULT_INSTITUTION_CATEGORIES,
} from "@/lib/adminDataStore";
import { INSTITUTIONS_LIST } from "@/data/mockData";

interface InstitutionCategoriesPanelProps {
  showToast?: (message: string) => void;
}

const PRESET_COLORS = [
  { name: "Crimson Maroon", hex: "#892C30" },
  { name: "Tangerine Orange", hex: "#F15E2F" },
  { name: "Navy Blue", hex: "#1E40AF" },
  { name: "Emerald Green", hex: "#059669" },
  { name: "Royal Purple", hex: "#7C3AED" },
  { name: "Amber Gold", hex: "#D97706" },
];

export const InstitutionCategoriesPanel: React.FC<InstitutionCategoriesPanelProps> = ({ showToast }) => {
  const [categories, setCategories] = useState<InstitutionCategory[]>([]);
  const [institutions, setInstitutions] = useState<InstitutionItem[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  // Form states for new category
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatColor, setNewCatColor] = useState("#892C30");
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = () => {
    setCategories(getStoredInstitutionCategories());
    setInstitutions(getStoredInstitutions());
  };

  useEffect(() => {
    loadData();
    const handleSync = () => loadData();
    window.addEventListener("alumnex_data_sync", handleSync);
    return () => window.removeEventListener("alumnex_data_sync", handleSync);
  }, []);

  // Compute campus counts per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    institutions.forEach((inst) => {
      const cat = (inst.category || "College").toLowerCase();
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [institutions]);

  // Handle category creation
  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmedName = newCatName.trim();
    if (!trimmedName) {
      setFormError("Category name is required.");
      return;
    }

    const id = trimmedName.toLowerCase().replace(/[^a-z0-9]/g, "-");
    const exists = categories.some((c) => c.id === id || c.name.toLowerCase() === trimmedName.toLowerCase());
    if (exists) {
      setFormError(`A category named "${trimmedName}" already exists.`);
      return;
    }

    const newCat: InstitutionCategory = {
      id,
      name: trimmedName,
      description: newCatDesc.trim() || `${trimmedName} classification for PPG campuses`,
      badgeColor: newCatColor,
      enabled: true,
    };

    addStoredInstitutionCategory(newCat);
    setCategories(getStoredInstitutionCategories());
    setIsAddModalOpen(false);
    setNewCatName("");
    setNewCatDesc("");
    showToast?.(`Category "${trimmedName}" added successfully.`);
  };

  // Toggle category enabled state
  const handleToggleCategory = (id: string, currentEnabled: boolean) => {
    updateStoredInstitutionCategory(id, { enabled: !currentEnabled });
    setCategories(getStoredInstitutionCategories());
    showToast?.(`Category status updated.`);
  };

  // Delete custom category
  const handleDeleteCategory = (cat: InstitutionCategory) => {
    if (cat.id === "institute" || cat.id === "college") {
      alert(`The core category "${cat.name}" cannot be deleted as it is a system default.`);
      return;
    }
    if (confirm(`Are you sure you want to delete category "${cat.name}"? Any campuses under this category will fall back to "College".`)) {
      deleteStoredInstitutionCategory(cat.id);
      // Reassign affected campuses to College
      const updatedInsts = institutions.map((inst) =>
        inst.category?.toLowerCase() === cat.id ? { ...inst, category: "College" } : inst
      );
      saveStoredInstitutions(updatedInsts);
      setCategories(getStoredInstitutionCategories());
      setInstitutions(updatedInsts);
      showToast?.(`Deleted category "${cat.name}".`);
    }
  };

  // Update campus category assignment
  const handleCampusCategoryChange = (campusId: string, newCategory: string) => {
    updateStoredInstitution(campusId, { category: newCategory });
    const updated = getStoredInstitutions();
    setInstitutions(updated);
    const campus = updated.find((c) => c.id === campusId);
    showToast?.(`Reassigned ${campus?.shortName || campusId} to "${newCategory}".`);
  };

  // Reset to defaults
  const handleResetDefaults = () => {
    if (confirm("Reset institution categories and all campus assignments to factory defaults?")) {
      saveStoredInstitutionCategories(DEFAULT_INSTITUTION_CATEGORIES);
      saveStoredInstitutions(INSTITUTIONS_LIST);
      setCategories(DEFAULT_INSTITUTION_CATEGORIES);
      setInstitutions(INSTITUTIONS_LIST);
      showToast?.("Institution categories reset to default.");
    }
  };

  // Filtered institutions
  const filteredInstitutions = useMemo(() => {
    return institutions.filter((inst) => {
      const matchesSearch =
        inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inst.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inst.id.toLowerCase().includes(searchQuery.toLowerCase());
      const instCat = (inst.category || "College").toLowerCase();
      const matchesCategory = filterCategory === "all" || instCat === filterCategory.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  }, [institutions, searchQuery, filterCategory]);

  return (
    <div className="space-y-6">
      {/* Overview Metric Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <Building2 className="w-4 h-4 text-[#892C30]" />
            <span>Total Campuses</span>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">{institutions.length}</p>
          <span className="text-[11px] text-slate-500">PPG Group of Institutions</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#892C30]/5 border border-[#892C30]/20 shadow-xs">
          <div className="flex items-center gap-2 text-[#892C30] text-xs font-bold uppercase tracking-wider">
            <School className="w-4 h-4" />
            <span>Institutes</span>
          </div>
          <p className="text-2xl font-black text-[#892C30] mt-2">{categoryCounts["institute"] || 0}</p>
          <span className="text-[11px] text-slate-600 dark:text-slate-400">Technical & Specialized</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F15E2F]/5 border border-[#F15E2F]/20 shadow-xs">
          <div className="flex items-center gap-2 text-[#F15E2F] text-xs font-bold uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" />
            <span>Colleges</span>
          </div>
          <p className="text-2xl font-black text-[#F15E2F] mt-2">{categoryCounts["college"] || 0}</p>
          <span className="text-[11px] text-slate-600 dark:text-slate-400">Degree & Professional</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Active Categories</span>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">{categories.length}</p>
          <span className="text-[11px] text-slate-500">Classification Types</span>
        </div>
      </div>

      {/* Categories Management Section */}
      <div className="adm-card">
        <div className="adm-card-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#892C30]" />
              Institution Categories Classification
            </h3>
            <span className="text-[11px] text-slate-500">
              Manage institution types (e.g. Institute, College) used across the header navigation, directory filters, and modal registration pickers.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-3 py-1.5 text-xs font-bold rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Reset to defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen((v) => !v)}
              className="adm-btn-primary text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Category</span>
            </button>
          </div>
        </div>

        {/* Inline Category Adder */}
        {isAddModalOpen && (
          <form onSubmit={handleCreateCategory} className="p-5 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#892C30]" />
                Create New Category
              </h4>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Academy, Center, School"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#892C30]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Brief description of this classification..."
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#892C30]/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Badge Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_COLORS.map((clr) => (
                  <button
                    key={clr.hex}
                    type="button"
                    onClick={() => setNewCatColor(clr.hex)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      newCatColor === clr.hex
                        ? "border-slate-900 dark:border-white shadow-xs font-bold"
                        : "border-slate-200 dark:border-slate-700 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full inline-block"
                      style={{ backgroundColor: clr.hex }}
                    />
                    <span className="text-slate-700 dark:text-slate-300 text-[11px]">{clr.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {formError && <p className="text-xs text-rose-500 font-semibold">{formError}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="adm-btn-primary text-xs cursor-pointer">
                <Check className="w-3.5 h-3.5" />
                <span>Save Category</span>
              </button>
            </div>
          </form>
        )}

        {/* Categories Grid */}
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {categories.map((cat) => {
            const count = categoryCounts[cat.id.toLowerCase()] || 0;
            const isDefault = cat.id === "institute" || cat.id === "college";
            return (
              <div
                key={cat.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:shadow-xs transition-shadow flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.badgeColor }}
                    />
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {cat.name}
                    </span>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${cat.badgeColor}15`,
                        color: cat.badgeColor,
                      }}
                    >
                      {count} {count === 1 ? "Campus" : "Campuses"}
                    </span>
                    {isDefault && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {cat.description || "Institutional classification for PPG campuses"}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleCategory(cat.id, cat.enabled !== false)}
                    className={`text-[10px] font-bold px-2 py-1 rounded-lg border transition-colors cursor-pointer ${
                      cat.enabled !== false
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                        : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {cat.enabled !== false ? "Active" : "Disabled"}
                  </button>

                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      title="Delete category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Campus to Category Assignment Table */}
      <div className="adm-card">
        <div className="adm-card-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#892C30]" />
              Campus Category Assignments ({institutions.length} Institutions)
            </h3>
            <span className="text-[11px] text-slate-500">
              Assign each campus to either “Institute” or “College” classification. Changes update header dropdowns and directory filters immediately.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#892C30] cursor-pointer"
            >
              <option value="all">All Classifications</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Filter campuses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#892C30] w-36 sm:w-44"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] uppercase font-bold text-slate-500 tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Campus / Institution Name</th>
                <th className="px-4 py-3">Code / ID</th>
                <th className="px-4 py-3">Current Category</th>
                <th className="px-4 py-3 text-right">Reassign Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredInstitutions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                    No campuses found matching your filter.
                  </td>
                </tr>
              ) : (
                filteredInstitutions.map((inst) => {
                  const assignedCat = inst.category || "College";
                  const catDef = categories.find(
                    (c) => c.name.toLowerCase() === assignedCat.toLowerCase() || c.id === assignedCat.toLowerCase()
                  );
                  const badgeColor = catDef?.badgeColor || (assignedCat === "Institute" ? "#892C30" : "#F15E2F");

                  return (
                    <tr
                      key={inst.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{inst.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{inst.shortName}</span>
                        <span className="text-[10px] text-slate-400 ml-1.5">({inst.id})</span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                          style={{
                            backgroundColor: `${badgeColor}15`,
                            color: badgeColor,
                          }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: badgeColor }}
                          />
                          {assignedCat}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <select
                          value={assignedCat}
                          onChange={(e) => handleCampusCategoryChange(inst.id, e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#892C30] cursor-pointer"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


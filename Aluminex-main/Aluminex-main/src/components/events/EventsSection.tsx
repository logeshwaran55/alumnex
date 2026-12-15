"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Sparkles,
  Ticket,
  Filter,
  CheckCircle2,
  LayoutGrid,
  Layers
} from "lucide-react";
import { getStoredEvents, saveStoredEvents, DATA_SYNC_EVENT, EventItem, DEFAULT_PPGIT_EVENTS } from "@/lib/adminDataStore";
import { fetchEventsFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";
import { TicketCtaCard } from "@/components/events/TicketCtaCard";
import { SmartEventCard } from "@/components/events/SmartEventCard";
import { SmartEventDeck } from "@/components/events/SmartEventDeck";
import { EventRsvpModal } from "@/components/modals/EventRsvpModal";

const EVENT_FILTER_TABS = [
  "All Gatherings",
  "Reunions",
  "Tech Talk / Webinar",
  "City Meet",
] as const;

export const EventsSection: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>(DEFAULT_PPGIT_EVENTS);
  const [activeCategory, setActiveCategory] = useState<string>("All Gatherings");
  const [viewMode, setViewMode] = useState<"grid" | "deck">("grid");
  const [selectedEventForRsvp, setSelectedEventForRsvp] = useState<EventItem | null>(null);

  useEffect(() => {
    const cached = getStoredEvents();
    if (cached.length > 0) setEvents(cached);

    const loadLive = async () => {
      const live = await fetchEventsFromSupabase();
      if (live && live.length > 0) {
        setEvents(live);
        saveStoredEvents(live);
      }
    };

    loadLive();

    const unsub = subscribeToTableUpdates("events", () => loadLive());

    const handleSync = () => {
      setEvents(getStoredEvents());
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      unsub();
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Premier Master Event (Featured Homecoming or first item)
  const masterEvent = useMemo(() => {
    if (events.length === 0) return null;
    return events.find((e) => e.type === "Reunion") || events[0];
  }, [events]);

  // Filtered Roster for the ticket grid below
  const filteredEvents = useMemo(() => {
    if (activeCategory === "All Gatherings") return events;
    return events.filter((e) => e.type === activeCategory);
  }, [events, activeCategory]);

  return (
    <section id="events" className="py-12 sm:py-16 lg:py-20 bg-[#F7F9FC] text-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* =========================================================================
            1. FEATURED MASTER TICKET CTA SHOWCASE (Reverse-Engineered Framer Template)
           ========================================================================= */}
        {masterEvent && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-[#14213D]" />
                <span className="text-xs font-mono font-bold tracking-widest uppercase text-slate-500">
                  Featured Admission Pass
                </span>
              </div>
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                ★ 100% Verified PPG Conclave
              </span>
            </div>

            <TicketCtaCard
              event={masterEvent}
              onClaimPass={(ev) => setSelectedEventForRsvp(ev)}
            />
          </div>
        )}

        {/* =========================================================================
            2. SECTION HEADER & CATEGORY FILTER TABS
           ========================================================================= */}
        <div className="pt-6 border-t border-slate-200/80">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-50 text-[#14213D] border border-[#CBD5E1] text-xs font-bold font-mono uppercase tracking-wider mb-2">
                <Calendar className="w-3.5 h-3.5 text-[#14213D]" />
                Upcoming Conclaves & Chapter Meets
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202938] tracking-tight">
                All Scheduled Gatherings
              </h3>
            </div>

            {/* Filter Pills & View Mode Switcher */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {EVENT_FILTER_TABS.map((tab) => {
                  const isActive = activeCategory === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveCategory(tab)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        isActive
                          ? "bg-[#14213D] text-white shadow-xs"
                          : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/90 shadow-2xs"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              {/* View Switcher: Grid vs 3D Deck */}
              <div className="inline-flex items-center p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                  title="Grid Layout"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("deck")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "deck"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                  title="3D Stack Deck (Framer Clone)"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">3D Deck</span>
                </button>
              </div>
            </div>
          </div>

          {/* =========================================================================
              3. SMART EVENT CARD SHOWCASE (Reverse-Engineered Framer Clone)
             ========================================================================= */}
          {filteredEvents.length === 0 ? (
            <div className="py-12 text-center rounded-2xl bg-white border border-dashed border-slate-300">
              <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No events found in this category.</p>
              <button
                type="button"
                onClick={() => setActiveCategory("All Gatherings")}
                className="mt-2 text-xs text-[#14213D] font-bold hover:underline"
              >
                View all scheduled events
              </button>
            </div>
          ) : viewMode === "deck" ? (
            <SmartEventDeck
              events={filteredEvents}
              onClaimPass={(ev) => setSelectedEventForRsvp(ev)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredEvents.map((event, index) => (
                <SmartEventCard
                  key={event.id}
                  event={event}
                  index={index}
                  onClaimPass={(ev) => setSelectedEventForRsvp(ev)}
                />
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Interactive Admission Pass RSVP Modal */}
      <EventRsvpModal
        event={selectedEventForRsvp}
        isOpen={Boolean(selectedEventForRsvp)}
        onClose={() => setSelectedEventForRsvp(null)}
      />
    </section>
  );
};

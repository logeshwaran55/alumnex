"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { SectionHeader } from "@/components/common/SectionHeader";
import { motion } from "framer-motion";
import {
  Calendar,
  ArrowRight,
  Sparkles,
  Award,
} from "lucide-react";
import { EventItem, getStoredEvents, DEFAULT_PPGIT_EVENTS } from "@/lib/adminDataStore";
import { fetchEventsFromSupabase } from "@/services/supabaseSync";
import { SmartEventCard } from "@/components/events/SmartEventCard";
import { EventRsvpModal } from "@/components/modals/EventRsvpModal";

interface HomeEventsSectionProps {
  onOpenEventAttendance?: () => void;
}

export const HomeEventsSection: React.FC<HomeEventsSectionProps> = ({ onOpenEventAttendance }) => {
  const [events, setEvents] = useState<EventItem[]>(DEFAULT_PPGIT_EVENTS.slice(0, 3));
  const [selectedEventForRsvp, setSelectedEventForRsvp] = useState<EventItem | null>(null);

  useEffect(() => {
    // 1. Initial cached events
    const cached = getStoredEvents();
    if (cached.length > 0) {
      setEvents(cached.slice(0, 3));
    }

    // 2. Fetch live events from database
    const loadEvents = async () => {
      try {
        const live = await fetchEventsFromSupabase();
        if (live && live.length > 0) {
          setEvents(live.slice(0, 3));
        }
      } catch (err) {
        console.warn("HomeEventsSection fetch error:", err);
      }
    };

    loadEvents();
  }, []);

  return (
    <section id="events" className="scroll-mt-20 sm:scroll-mt-24 py-14 sm:py-20 bg-white border-t border-slate-200 transition-colors relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <SectionHeader
          label="Conclaves, Meets & Webinars"
          title="Events & Meets"
          summary="Reconnect with batchmates, join reunions on campus, and claim your verified admission passes for upcoming symposia."
          linkLabel="All Events"
          linkHref="/events"
          actions={
            onOpenEventAttendance && (
              <button
                type="button"
                onClick={onOpenEventAttendance}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14213D] hover:bg-[#3157A4] active:scale-95 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                title="Submit your event attendance for +0.5★ reward"
              >
                <Award className="w-3.5 h-3.5 text-[#16A6A0]" />
                <span>Event Attendance</span>
              </button>
            )
          }
        />

        {/* 3 Featured Smart Event Cards (Reverse-Engineered Framer Clone, Zero Overlap) */}
        {events.length === 0 ? (
          <div className="w-full rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center my-6">
            <Calendar className="w-10 h-10 text-stone-400 dark:text-stone-500 mx-auto mb-3 opacity-70" />
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">No Upcoming Events Scheduled</h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-md mx-auto">
              Check back soon for new alumni reunions, cultural meets, and webinars.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {events.map((ev, idx) => (
              <SmartEventCard
                key={ev.id || idx}
                event={ev}
                index={idx}
                onClaimPass={(eventToClaim) => setSelectedEventForRsvp(eventToClaim)}
              />
            ))}
          </div>
        )}

        {/* Bottom Banner with "For More Details" CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mt-8 w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-shadow"
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#16A6A0]/10 border border-[#16A6A0]/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#16A6A0]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-sm sm:text-base font-bold text-[#14213D] leading-tight truncate">
                    Plan Your Reunion & Register for Upcoming Conclaves
                  </h4>
                  <span className="shrink-0 rounded-full bg-[#3157A4]/10 px-2 py-0.5 text-[10px] font-bold text-[#3157A4] border border-[#3157A4]/20">
                    Verified Passes
                  </span>
                </div>
                <p className="text-xs text-[#718096] line-clamp-1 leading-normal">
                  Check batch-wise reunion dates, campus accommodations, and claim your admission passes.
                </p>
              </div>
            </div>

            <div className="shrink-0 w-full sm:w-auto self-center">
              <Link
                href="/events"
                className="flex sm:inline-flex w-full sm:w-auto items-center justify-center rounded-xl bg-[#14213D] hover:bg-[#3157A4] px-6 py-2.5 text-xs font-bold text-white active:scale-95 transition-all text-center"
              >
                <span>Explore All Events</span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Interactive Admission Pass Modal */}
      <EventRsvpModal
        event={selectedEventForRsvp}
        isOpen={Boolean(selectedEventForRsvp)}
        onClose={() => setSelectedEventForRsvp(null)}
      />
    </section>
  );
};

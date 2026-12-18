"use client";

import React, { useState, useEffect } from "react";
import { OPEN_ATTENDANCE_EVENT } from "@/components/layout/LeftSidebar";
import { EventAttendanceSubmissionModal } from "@/components/modals/EventAttendanceSubmissionModal";

export const PublicShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAttendanceOpen, setIsAttendanceOpen] = useState(false);

  useEffect(() => {
    const handleOpenAttendance = () => setIsAttendanceOpen(true);
    window.addEventListener(OPEN_ATTENDANCE_EVENT, handleOpenAttendance);
    return () => window.removeEventListener(OPEN_ATTENDANCE_EVENT, handleOpenAttendance);
  }, []);

  return (
    <>
      <div className="public-shell min-h-screen flex flex-col bg-[#F5F6F8] text-[#14213D]">
        {children}
      </div>
      <EventAttendanceSubmissionModal
        isOpen={isAttendanceOpen}
        onClose={() => setIsAttendanceOpen(false)}
      />
    </>
  );
};

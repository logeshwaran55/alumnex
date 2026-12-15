"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { LeftSidebar, OPEN_ATTENDANCE_EVENT } from "@/components/layout/LeftSidebar";
import { EventAttendanceSubmissionModal } from "@/components/modals/EventAttendanceSubmissionModal";

export const PublicShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const [isAttendanceOpen, setIsAttendanceOpen] = useState(false);

  const isAdminRoute =
    pathname.startsWith("/admin") || pathname.startsWith("/alumnex/admin");

  useEffect(() => {
    const handleOpenAttendance = () => setIsAttendanceOpen(true);
    window.addEventListener(OPEN_ATTENDANCE_EVENT, handleOpenAttendance);
    return () => window.removeEventListener(OPEN_ATTENDANCE_EVENT, handleOpenAttendance);
  }, []);

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <LeftSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
        {children}
      </div>
      <EventAttendanceSubmissionModal
        isOpen={isAttendanceOpen}
        onClose={() => setIsAttendanceOpen(false)}
      />
    </>
  );
};

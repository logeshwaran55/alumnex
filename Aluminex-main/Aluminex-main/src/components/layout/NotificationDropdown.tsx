import React, { useState } from "react";
import { Bell, CheckCheck, Heart, Briefcase, Calendar, Award } from "lucide-react";
import { PLATFORM_NOTIFICATIONS } from "@/data/mockData";
import { PlatformNotification } from "@/types/alumnex";

interface NotificationDropdownProps {
  onSelectTribute?: () => void;
  onSelectReferral?: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  onSelectTribute,
  onSelectReferral,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<PlatformNotification[]>(PLATFORM_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const getIcon = (type: PlatformNotification["type"]) => {
    switch (type) {
      case "tribute":
        return <Heart className="w-4 h-4 text-[#D97706]" />;
      case "referral":
        return <Briefcase className="w-4 h-4 text-[#6E1E22]" />;
      case "event":
        return <Calendar className="w-4 h-4 text-[#892C30]" />;
      case "ranking":
        return <Award className="w-4 h-4 text-[#B45309]" />;
    }
  };

  return (
    <div className="relative">
      <button
        id="notification-bell-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-1.5 sm:p-2 rounded-xl text-[#475569] hover:text-[#6E1E22] hover:bg-emerald-50 transition-colors focus:outline-none cursor-pointer shrink-0"
        aria-label="View notifications"
      >
        <Bell className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#D97706] text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 z-40 bg-slate-900/10 sm:bg-transparent"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown panel */}
          <div className="fixed top-20 left-3 right-3 sm:absolute sm:top-auto sm:left-auto sm:right-0 sm:mt-2 sm:w-96 max-w-sm mx-auto sm:mx-0 rounded-2xl bg-white shadow-2xl border border-emerald-900/10 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="px-4 py-3 bg-[#F8FAFC] border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#0F172A]">Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#892C30]/15 text-[#6E1E22]">
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs text-[#D97706] hover:text-[#B45309] font-medium flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => {
                    if (notif.type === "tribute" && onSelectTribute) onSelectTribute();
                    if (notif.type === "referral" && onSelectReferral) onSelectReferral();
                    setIsOpen(false);
                  }}
                  className={`p-3.5 hover:bg-emerald-50/50 cursor-pointer transition-colors flex items-start gap-3 ${
                    !notif.read ? "bg-[#F8FAFC]/60" : ""
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-semibold text-[#0F172A] truncate">
                        {notif.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {notif.time}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] mt-0.5 line-clamp-2 leading-relaxed">
                      {notif.description}
                    </p>
                  </div>
                  {!notif.read && (
                    <div className="w-2 h-2 rounded-full bg-[#D97706] shrink-0 mt-1.5" />
                  )}
                </div>
              ))}
            </div>

            <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-slate-100 text-center">
              <span className="text-xs text-[#6E1E22] font-semibold hover:underline cursor-pointer">
                View All PPG Network Activity →
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

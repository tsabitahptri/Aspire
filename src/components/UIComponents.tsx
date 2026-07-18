import React from "react";
import { ApplicationStatus, VacancyStatus, UserStatus } from "../types";
import { AlertCircle, CheckCircle2, XCircle, Loader2 } from "lucide-react";

// Status Badge for Applications
export function StatusBadge({ status }: { status: ApplicationStatus }) {
  switch (status) {
    case "PENDING":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-250 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
          Pending
        </span>
      );
    case "ACCEPTED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-250 shadow-2xs">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Lolos Seleksi
        </span>
      );
    case "REJECTED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-250 shadow-2xs">
          <XCircle className="w-3.5 h-3.5 text-rose-600" />
          Ditolak
        </span>
      );
  }
}

// Status Badge for Vacancies
export function VacancyStatusBadge({ status }: { status: VacancyStatus }) {
  if (status === "OPEN") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-700 border border-emerald-200">
        Buka
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest bg-slate-50 text-slate-500 border border-slate-200">
      Tutup
    </span>
  );
}

// Status Badge for User Activation
export function UserStatusBadge({ status }: { status: UserStatus }) {
  if (status === "ACTIVE") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-700 border border-emerald-200">
        Aktif
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest bg-amber-50 text-amber-750 border border-amber-200 animate-pulse">
      Menunggu Aktivasi
    </span>
  );
}

// Custom alert component
export function Alert({
  type = "info",
  message,
  onClose
}: {
  type?: "info" | "success" | "error";
  message: string;
  onClose?: () => void;
}) {
  const styles = {
    info: "bg-blue-50 text-blue-800 border-blue-200",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    error: "bg-rose-50 text-rose-800 border-rose-200"
  };

  const icons = {
    info: <AlertCircle className="w-5 h-5 text-blue-650 shrink-0" />,
    success: <CheckCircle2 className="w-5 h-5 text-emerald-650 shrink-0" />,
    error: <XCircle className="w-5 h-5 text-rose-650 shrink-0" />
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${styles[type]} shadow-sm transition-all duration-300`}>
      {icons[type]}
      <div className="flex-1 text-xs font-semibold leading-relaxed">{message}</div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 font-bold px-2 rounded hover:bg-black/5 transition-all cursor-pointer"
        >
          &times;
        </button>
      )}
    </div>
  );
}

// Full-screen or page loading spinner
export function Loader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
      <span className="mt-3.5 text-xs font-bold uppercase tracking-widest text-slate-400">{label}</span>
    </div>
  );
}

// ASPIRE Beautiful Vector Logo
export function AspireLogo({
  className = "w-16 h-16",
  strokeColor = "#336799",
  fillColor = "#FFD700"
}: {
  className?: string;
  strokeColor?: string;
  fillColor?: string;
}) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Hexagon outline */}
      <path
        d="M 60,10 L 22,32 L 22,88 L 60,110 L 98,88"
        stroke={strokeColor}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 60,10 L 78,20"
        stroke={strokeColor}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Circuit Nodes representing "Information System / Tech" */}
      <path
        d="M 85,24 L 96,30 L 96,44 L 88,52"
        stroke={strokeColor}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="88" cy="52" r="4.5" fill={strokeColor} />
      
      <path
        d="M 98,72 L 106,72"
        stroke={strokeColor}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="106" cy="72" r="4.5" fill={strokeColor} />

      {/* 'A' Ribbon */}
      <path
        d="M 41,84 L 60,34 L 79,84"
        stroke={strokeColor}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Gold triangle inside */}
      <polygon
        points="60,52 49,74 71,74"
        fill={fillColor}
      />
    </svg>
  );
}

// Modal component
export function Modal({
  isOpen,
  onClose,
  title,
  children
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="flex min-h-full items-center justify-center p-4 text-center">
        <div className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all w-full max-w-lg p-6 border border-slate-200">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">{title}</h3>
            <button
              onClick={onClose}
              className="rounded-full p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

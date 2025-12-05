"use client";

import * as React from "react";
import {
  Building,
  Fuel,
  Users,
  Clock,
  Bell,
  Settings as SystemSettings,
  Database,
  HelpCircle,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const settingsSections = [
  { id: "profile", title: "Station Profile", icon: Building, description: "Manage your station's details, logo, and contact info." },
  { id: "fuel", title: "Fuel Configuration", icon: Fuel, description: "Set fuel prices, manage pump settings, and configure taxes." },
  { id: "users", title: "User Management", icon: Users, description: "Define roles, permissions, and password policies." },
  { id: "shifts", title: "Shift Settings", icon: Clock, description: "Configure shift durations, breaks, and report requirements." },
  { id: "notifications", title: "Notifications", icon: Bell, description: "Customize alert thresholds and notification channels." },
  { id: "system", title: "System Preferences", icon: SystemSettings, description: "Adjust regional settings, theme, and language." },
  { id: "backup", title: "Backup & Sync", icon: Database, description: "Manage data synchronization, backups, and exports." },
  { id: "help", title: "About & Help", icon: HelpCircle, description: "View system info and access support resources." },
];

function SettingsContent({ id }: { id: string }) {
    const section = settingsSections.find(s => s.id === id);
    if (!section) return null;

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
            <p className="text-muted-foreground mt-2">{section.description}</p>
            <div className="mt-8 p-8 border-2 border-dashed rounded-lg flex items-center justify-center h-64">
                <p className="text-muted-foreground">Content for {section.title} will be displayed here.</p>
            </div>
        </div>
    )
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] = React.useState("profile");

  return (
    <div className="flex flex-col md:flex-row gap-8 h-full">
      <aside className="w-full md:w-1/4 lg:w-1/5">
        <h1 className="text-2xl font-bold tracking-tight mb-4 px-2">Settings</h1>
        <nav className="flex flex-col gap-1">
          {settingsSections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-primary",
                activeSection === section.id && "bg-muted text-primary"
              )}
            >
              <section.icon className="h-4 w-4" />
              <span className="flex-1">{section.title}</span>
              <ChevronRight className={cn(
                  "h-4 w-4 transition-transform",
                  activeSection === section.id && "translate-x-1"
              )} />
            </button>
          ))}
        </nav>
      </aside>
      <main className="flex-1 -mt-4 md:mt-0">
        <SettingsContent id={activeSection} />
      </main>
    </div>
  );
}

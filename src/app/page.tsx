"use client";

import { useState, useEffect, useCallback } from "react";

type ServiceStatus = "operational" | "degraded" | "partial_outage" | "major_outage" | "maintenance";

interface Service {
  id: string;
  name: string;
  url?: string;
  group: string;
  status: ServiceStatus;
  responseTime?: number;
  uptime90d: number; // percentage
  lastChecked: string;
  history: { date: string; status: ServiceStatus }[];
}

interface Incident {
  id: string;
  title: string;
  status: "investigating" | "identified" | "monitoring" | "resolved";
  severity: "minor" | "major" | "critical";
  createdAt: string;
  updatedAt: string;
  updates: { message: string; timestamp: string }[];
  affectedServices: string[];
}

const STATUS_CONFIG: Record<ServiceStatus, { label: string; color: string; dot: string }> = {
  operational: { label: "Operational", color: "text-green-600", dot: "bg-green-500" },
  degraded: { label: "Degraded", color: "text-yellow-600", dot: "bg-yellow-500" },
  partial_outage: { label: "Partial Outage", color: "text-orange-600", dot: "bg-orange-500" },
  major_outage: { label: "Major Outage", color: "text-red-600", dot: "bg-red-500" },
  maintenance: { label: "Maintenance", color: "text-blue-600", dot: "bg-blue-500" },
};

const SAMPLE_SERVICES: Service[] = [
  { id: "1", name: "Shinobi App (iOS)", url: "https://shinobiapp.com", group: "Shinobi", status: "operational", responseTime: 120, uptime90d: 99.9, lastChecked: new Date().toISOString(), history: [] },
  { id: "2", name: "Shinobi App (Android)", group: "Shinobi", status: "operational", responseTime: 115, uptime90d: 99.8, lastChecked: new Date().toISOString(), history: [] },
  { id: "3", name: "Firebase Backend", group: "Shinobi", status: "operational", responseTime: 45, uptime90d: 99.95, lastChecked: new Date().toISOString(), history: [] },
  { id: "4", name: "Sanity CMS", group: "Shinobi", status: "operational", responseTime: 89, uptime90d: 99.99, lastChecked: new Date().toISOString(), history: [] },
  { id: "5", name: "SMT Website", url: "https://selfmadetheme.com", group: "Self Made Theme", status: "operational", responseTime: 200, uptime90d: 99.7, lastChecked: new Date().toISOString(), history: [] },
  { id: "6", name: "SMT App", group: "Self Made Theme", status: "operational", responseTime: 150, uptime90d: 99.6, lastChecked: new Date().toISOString(), history: [] },
  { id: "7", name: "License API", group: "Self Made Theme", status: "operational", responseTime: 80, uptime90d: 99.9, lastChecked: new Date().toISOString(), history: [] },
  { id: "8", name: "Second Brain", url: "https://brain.jeremypitault.com", group: "Tools", status: "operational", responseTime: 300, uptime90d: 99.5, lastChecked: new Date().toISOString(), history: [] },
  { id: "9", name: "Shinobi Dashboard", group: "Tools", status: "operational", responseTime: 180, uptime90d: 99.8, lastChecked: new Date().toISOString(), history: [] },
];

export default function Home() {
  const [services, setServices] = useState(SAMPLE_SERVICES);
  const [incidents, setIncidents] = useState<Incident[]>([]);

  const allOperational = services.every((s) => s.status === "operational");

  const groups = [...new Set(services.map((s) => s.group))];

  // Uptime bars for last 90 days (simulated)
  const uptimeBars = Array.from({ length: 90 }, (_, i) => {
    const r = Math.random();
    return r > 0.97 ? "degraded" : r > 0.99 ? "partial_outage" : "operational";
  });

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Service Status</h1>
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${allOperational ? "bg-green-50 dark:bg-green-900/20" : "bg-red-50 dark:bg-red-900/20"}`}>
            <div className={`w-3 h-3 rounded-full ${allOperational ? "bg-green-500 animate-pulse" : "bg-red-500 animate-pulse"}`} />
            <span className={`font-semibold ${allOperational ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
              {allOperational ? "All Systems Operational" : "Some Systems Experiencing Issues"}
            </span>
          </div>
        </div>

        {/* Services by group */}
        {groups.map((group) => (
          <div key={group} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold">{group}</h2>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {services.filter((s) => s.group === group).map((service) => {
                const config = STATUS_CONFIG[service.status];
                return (
                  <div key={service.id} className="px-6 py-4 flex justify-between items-center">
                    <div>
                      <p className="font-medium">{service.name}</p>
                      {service.responseTime && (
                        <p className="text-xs text-gray-400">{service.responseTime}ms | {service.uptime90d}% uptime</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${config.dot}`} />
                      <span className={`text-sm ${config.color}`}>{config.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Uptime chart */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="font-semibold mb-3">90-Day Uptime</h2>
          <div className="flex gap-0.5">
            {uptimeBars.map((status, i) => (
              <div
                key={i}
                className={`flex-1 h-8 rounded-sm ${
                  status === "operational" ? "bg-green-400" :
                  status === "degraded" ? "bg-yellow-400" : "bg-orange-400"
                }`}
                title={`Day ${90 - i}: ${status}`}
              />
            ))}
          </div>
          <div className="flex justify-between mt-1 text-xs text-gray-400">
            <span>90 days ago</span>
            <span>Today</span>
          </div>
        </div>

        {/* Incidents */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="font-semibold mb-3">Recent Incidents</h2>
          {incidents.length === 0 ? (
            <p className="text-gray-400 text-sm">No recent incidents. All systems are running smoothly.</p>
          ) : (
            incidents.map((inc) => (
              <div key={inc.id} className="border-l-2 border-yellow-500 pl-4 mb-4">
                <h3 className="font-medium">{inc.title}</h3>
                <p className="text-xs text-gray-400">{new Date(inc.createdAt).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>

        <p className="text-center text-xs text-gray-400">
          Last updated: {new Date().toLocaleString()}
        </p>
      </div>
    </main>
  );
}

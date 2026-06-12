/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string; // Emoji character or lucide prefix
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  categoryId: string;
  image: string;
  active: boolean;
}

export interface Professional {
  id: string;
  name: string;
  role: string; // e.g. "Cabeleireiro Master", "Barbeiro Visagista"
  avatar: string;
  rating: number;
  ratingCount: number;
  bio: string;
  active: boolean;
  servicesHandled: string[]; // List of Service IDs
  // Map of weekday index (0 = Sunday, 1 = Monday ...) to operating window for that day
  workingHours?: {
    [key: string]: { start: string; end: string; active: boolean };
  };
}

export interface Booking {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  serviceId: string;
  serviceName: string; // snapshots for historical accuracy
  servicePrice: number;
  professionalId: string;
  professionalName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
  notes?: string;
  remindersSent: boolean;
  rescheduledCount: number;
}

export interface BlockedDate {
  id: string;
  date: string; // YYYY-MM-DD
  reason: string;
  allDay: boolean;
  startHour?: string;
  endHour?: string;
}

export interface Review {
  id: string;
  userName: string;
  rating: number; // 1-5
  comment: string;
  date: string;
  serviceName?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  whatsappEnabled: boolean;
  smsEnabled: boolean;
}

export interface StoreConfig {
  name: string;
  description: string;
  logoUrl: string;
  bannerUrl: string;
  phone: string; // WhatsApp default
  address: string;
  openingHours: string;
  isOpen: boolean;
  segment: string; // e.g., "Barbearia", "Salão de Beleza", "Multiclínica"
}

export interface DashboardStats {
  totalClients: number;
  totalBookings: number;
  monthlyRevenue: number;
  pendingBookingsCount: number;
  topServices: { name: string; count: number; revenue: number }[];
  bookingsByDay: { day: string; count: number; revenue: number }[];
}

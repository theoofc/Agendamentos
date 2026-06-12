/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Category, Service, Professional, Booking, BlockedDate, Review, CustomerProfile, StoreConfig, DashboardStats } from "./src/types";

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

// Helper to write database
function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing database:", err);
  }
}

// Initial Seeding & Structure Setup
function readAndSeedDB(): any {
  let db: any = {};
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, "utf8");
      db = JSON.parse(content);
    } catch (err) {
      console.warn("Database empty or malformed. Re-seeding...");
    }
  }

  // Ensure default structures matching barber/salon requirements
  if (!db.categories || !db.services || !db.professionals || !db.bookings || !db.blockedDates || !db.reviews || !db.customers || !db.storeConfig || !db.adminUser) {
    console.log("Seeding premium scheduling database elements...");

    const categories: Category[] = [
      { id: "cat-1", name: "Cabelo & Corte", slug: "hair-cut", icon: "✂️" },
      { id: "cat-2", name: "Barba & Toalha", slug: "shave", icon: "🪒" },
      { id: "cat-3", name: "Tratamento Capilar", slug: "treatments", icon: "✨" },
      { id: "cat-4", name: "Estética & Pele", slug: "skincare", icon: "🧴" }
    ];

    const storeConfig: StoreConfig = {
      name: "L'Étoile Studio & Barbearia Co.",
      description: "Um novo conceito em design capilar, visagismo e cuidados pessoais. Combinamos técnicas clássicas, profissionais altamente qualificados e agendamento digital simplificado para elevar sua estética.",
      logoUrl: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=200&h=200&q=80",
      bannerUrl: "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&w=1200&q=80",
      phone: "5511999999999", // Editable in parameters
      address: "Alameda Lorena, 1540 - Jardins, São Paulo - SP",
      openingHours: "09:00 às 20:00 (Ter. a Sáb.)",
      isOpen: true,
      segment: "Salon & Barbearia"
    };

    const services: Service[] = [
      {
        id: "serv-1",
        name: "Corte Masculino Degradê / Visagista",
        description: "Alinhamento preciso das linhas de contorno com degradê moderno, lavagem hidratante e consultoria visagista inclusa para maior harmonia.",
        price: 60.00,
        durationMinutes: 45,
        categoryId: "cat-1",
        image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=500&q=80",
        active: true
      },
      {
        id: "serv-2",
        name: "Corte Feminino Design & Finalização",
        description: "Transformação do shape capilar guiada pelo visagismo, com lavagem com produtos de alta performance e escova modeladora de fechamento.",
        price: 130.00,
        durationMinutes: 60,
        categoryId: "cat-1",
        image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=500&q=80",
        active: true
      },
      {
        id: "serv-3",
        name: "Coloração Completa Premium",
        description: "Aplicação de coloração de grife internacional com agentes restauradores e protetores da fibra capilar.",
        price: 180.00,
        durationMinutes: 90,
        categoryId: "cat-1",
        image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=500&q=80",
        active: true
      },
      {
        id: "serv-4",
        name: "Barba Terapia com Toalha Quente",
        description: "Barba desenhada com navalha descartável, higienização profunda, massagem facial aromática e aplicação de vapor de ozônio para o máximo relaxamento.",
        price: 49.00,
        durationMinutes: 30,
        categoryId: "cat-2",
        image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=500&q=80",
        active: true
      },
      {
        id: "serv-5",
        name: "Aparado de Barba Expresso",
        description: "Corte e modelagem rápida de barba feito com máquina e finalizado com balm perfumado.",
        price: 30.00,
        durationMinutes: 20,
        categoryId: "cat-2",
        image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=500&q=80",
        active: true
      },
      {
        id: "serv-6",
        name: "Reconstrução Olaplex Definitiva",
        description: "Tratamento de choques reconstrutores que devolvem os aminoácidos e pontes de sulfeto desfeitas em procedimentos químicos.",
        price: 150.00,
        durationMinutes: 60,
        categoryId: "cat-3",
        image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=500&q=80",
        active: true
      },
      {
        id: "serv-7",
        name: "Limpeza de Pele Profunda e Vapor de Ozônio",
        description: "Extração minuciosa de comedões, esfoliação ultrassônica aromática e máscara calmante hidratante.",
        price: 95.00,
        durationMinutes: 50,
        categoryId: "cat-4",
        image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=500&q=80",
        active: true
      }
    ];

    const professionals: Professional[] = [
      {
        id: "prof-1",
        name: "Adriano Visagista",
        role: "Barbeiro Master & Especialista Visagista",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
        rating: 4.9,
        ratingCount: 142,
        bio: "Especialista em contornos faciais, visagismo masculino e técnicas de barbeamento clássico há mais de 10 anos.",
        active: true,
        servicesHandled: ["serv-1", "serv-4", "serv-5"],
        workingHours: {
          "1": { start: "09:00", end: "19:00", active: true },
          "2": { start: "09:00", end: "19:00", active: true },
          "3": { start: "09:00", end: "19:00", active: true },
          "4": { start: "09:00", end: "19:00", active: true },
          "5": { start: "09:00", end: "19:00", active: true },
          "6": { start: "09:00", end: "17:00", active: true },
          "0": { start: "10:00", end: "14:00", active: false }
        }
      },
      {
        id: "prof-2",
        name: "Sasha Fontes",
        role: "Hairstylist & Colorista Sênior",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80",
        rating: 5.0,
        ratingCount: 98,
        bio: "Apaixonada por transformações saudáveis, especialista internacional em reflexos, mechas e cortes sofisticados.",
        active: true,
        servicesHandled: ["serv-2", "serv-3", "serv-6"],
        workingHours: {
          "1": { start: "09:00", end: "20:00", active: true },
          "2": { start: "09:00", end: "20:00", active: true },
          "3": { start: "09:00", end: "20:00", active: true },
          "4": { start: "09:00", end: "20:00", active: true },
          "5": { start: "09:00", end: "20:00", active: true },
          "6": { start: "09:00", end: "18:00", active: true },
          "0": { start: "10:00", end: "14:00", active: false }
        }
      },
      {
        id: "prof-3",
        name: "Dra. Carolina Castro",
        role: "Esteticista Dermato-Estética",
        avatar: "https://images.unsplash.com/photo-1594744803329-e58b31de215f?auto=format&fit=crop&w=150&h=150&q=80",
        rating: 4.8,
        ratingCount: 65,
        bio: "Especialista em reconstrução estética fácil, peeling e massagem detox de regeneração.",
        active: true,
        servicesHandled: ["serv-7"],
        workingHours: {
          "1": { start: "09:00", end: "18:00", active: true },
          "2": { start: "09:00", end: "18:00", active: true },
          "3": { start: "09:00", end: "18:00", active: true },
          "4": { start: "09:00", end: "18:00", active: true },
          "5": { start: "09:00", end: "18:00", active: true },
          "6": { start: "09:00", end: "14:00", active: true },
          "0": { start: "09:00", end: "14:00", active: false }
        }
      }
    ];

    const d = new Date();
    const todayStr = d.toISOString().split("T")[0]; // YYYY-MM-DD
    
    // Add past dates for gorgeous revenue visuals
    const formatOffsetDate = (offset: number) => {
      const copy = new Date();
      copy.setDate(copy.getDate() + offset);
      return copy.toISOString().split("T")[0];
    };

    const bookings: Booking[] = [
      {
        id: "book-1",
        customerName: "Carlos Eduardo Gouvêa",
        customerPhone: "5511999887766",
        customerEmail: "carlos.gouvea@outlook.com",
        serviceId: "serv-1",
        serviceName: "Corte Masculino Degradê / Visagista",
        servicePrice: 60.00,
        professionalId: "prof-1",
        professionalName: "Adriano Visagista",
        date: formatOffsetDate(-2),
        time: "14:00",
        durationMinutes: 45,
        status: "confirmed",
        createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
        remindersSent: true,
        rescheduledCount: 0,
        notes: "Cabelo bem curto nas laterais."
      },
      {
        id: "book-2",
        customerName: "Ana Paula de Sousa",
        customerPhone: "5511988887755",
        customerEmail: "anapaula.sousa@gmail.com",
        serviceId: "serv-2",
        serviceName: "Corte Feminino Design & Finalização",
        servicePrice: 130.00,
        professionalId: "prof-2",
        professionalName: "Sasha Fontes",
        date: formatOffsetDate(-1),
        time: "10:30",
        durationMinutes: 60,
        status: "confirmed",
        createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
        remindersSent: true,
        rescheduledCount: 0,
        notes: "Gostaria de cortar franja."
      },
      {
        id: "book-3",
        customerName: "Vitor Vasconcelos",
        customerPhone: "5511977755444",
        customerEmail: "vitor.vasconcelos@tech.com",
        serviceId: "serv-4",
        serviceName: "Barba Terapia com Toalha Quente",
        servicePrice: 49.00,
        professionalId: "prof-1",
        professionalName: "Adriano Visagista",
        date: formatOffsetDate(0), // Hoje
        time: "16:00",
        durationMinutes: 30,
        status: "confirmed",
        createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
        remindersSent: false,
        rescheduledCount: 0,
        notes: "Navalha de alta sensibilidade."
      },
      {
        id: "book-4",
        customerName: "Juliana Mendes",
        customerPhone: "5511964259856",
        customerEmail: "juliana.mendes@glob.com",
        serviceId: "serv-3",
        serviceName: "Coloração Completa Premium",
        servicePrice: 180.00,
        professionalId: "prof-2",
        professionalName: "Sasha Fontes",
        date: formatOffsetDate(1), // Amanhã
        time: "09:30",
        durationMinutes: 90,
        status: "confirmed",
        createdAt: new Date().toISOString(),
        remindersSent: false,
        rescheduledCount: 0,
        notes: "Tom loiro perolado."
      },
      {
        id: "book-5",
        customerName: "Renato Augusto Silva",
        customerPhone: "5511973415124",
        customerEmail: "renato@uol.com.br",
        serviceId: "serv-7",
        serviceName: "Limpeza de Pele Profunda e Vapor de Ozônio",
        servicePrice: 95.00,
        professionalId: "prof-3",
        professionalName: "Dra. Carolina Castro",
        date: formatOffsetDate(2), // Daqui 2 dias
        time: "15:00",
        durationMinutes: 50,
        status: "confirmed",
        createdAt: new Date().toISOString(),
        remindersSent: false,
        rescheduledCount: 1,
        notes: "Retirada de cravos intensa."
      }
    ];

    const blockedDates: BlockedDate[] = [
      {
        id: "block-1",
        date: formatOffsetDate(5),
        reason: "Feriado Municipal - Unidade Fechada",
        allDay: true
      }
    ];

    const reviews: Review[] = [
      {
        id: "rev-1",
        userName: "Thiago Silva Barbosa",
        rating: 5,
        comment: "O Adriano Visagista é sem sombra de dúvidas o melhor barbeiro de São Paulo! O atendimento com toalha quente é esplêndido.",
        date: formatOffsetDate(-5),
        serviceName: "Barba Terapia com Toalha Quente"
      },
      {
        id: "rev-2",
        userName: "Mariana Alencar",
        rating: 5,
        comment: "Trabalho de coloração impecável da Sasha Fontes! Meu cabelo ficou sedoso, brilhante e no tom exato que eu queria. Super recomendo o estúdio.",
        date: formatOffsetDate(-3),
        serviceName: "Coloração Completa Premium"
      },
      {
        id: "rev-3",
        userName: "Renê Cavalcanti",
        rating: 4,
        comment: "Ambiente extremamente moderno, limpo e profissional. Sistema de agendamento online agilizou muito minha rotina.",
        date: formatOffsetDate(-2),
        serviceName: "Corte Masculino Degradê"
      }
    ];

    const customers: CustomerProfile[] = [
      {
        id: "cust-1",
        name: "Carlos Eduardo Gouvêa",
        email: "carlos.gouvea@outlook.com",
        phone: "5511999887766",
        createdAt: new Date().toISOString(),
        whatsappEnabled: true,
        smsEnabled: false
      },
      {
        id: "cust-2",
        name: "guest",
        email: "guest@guest.com",
        phone: "11999998888",
        createdAt: new Date().toISOString(),
        whatsappEnabled: true,
        smsEnabled: true
      }
    ];

    const adminUser = {
      username: "admin",
      password: "123"
    };

    db = {
      categories,
      services,
      professionals,
      bookings,
      blockedDates,
      reviews,
      customers,
      storeConfig,
      adminUser
    };

    writeDB(db);
  }

  return db;
}

let db = readAndSeedDB();

async function startServer() {
  const app = express();

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization, x-requested-with");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // STORE CONFIG
  app.get("/api/config", (req, res) => {
    res.json(db.storeConfig || {});
  });

  app.post("/api/config", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") {
      return res.status(401).json({ error: "Acesso administrativo não autorizado" });
    }
    db.storeConfig = { ...db.storeConfig, ...req.body };
    writeDB(db);
    res.json({ success: true, config: db.storeConfig });
  });

  // CATEGORIES
  app.get("/api/categories", (req, res) => {
    res.json(db.categories || []);
  });

  app.post("/api/categories", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { name, icon } = req.body;
    if (!name) return res.status(400).json({ error: "Nome obrigatório" });

    const id = "cat-" + Date.now();
    const newCat: Category = {
      id,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      icon: icon || "💇"
    };

    db.categories.push(newCat);
    writeDB(db);
    res.json({ success: true, category: newCat });
  });

  app.delete("/api/categories/:id", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });

    db.categories = db.categories.filter((c: any) => c.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
  });

  // SERVICES
  app.get("/api/services", (req, res) => {
    res.json(db.services || []);
  });

  app.post("/api/services", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });

    const s = req.body;
    if (!s.name || !s.price || !s.durationMinutes || !s.categoryId) {
      return res.status(400).json({ error: "Atributos pendentes para cadastro de serviço" });
    }

    const newService: Service = {
      id: "serv-" + Date.now(),
      name: s.name,
      description: s.description || "",
      price: Number(s.price),
      durationMinutes: Number(s.durationMinutes),
      categoryId: s.categoryId,
      image: s.image || "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=500&q=80",
      active: true
    };

    db.services.push(newService);
    writeDB(db);
    res.json({ success: true, service: newService });
  });

  app.put("/api/services/:id", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });

    const id = req.params.id;
    const s = req.body;
    const idx = db.services.findIndex((srv: any) => srv.id === id);
    if (idx === -1) return res.status(404).json({ error: "Serviço não encontrado" });

    db.services[idx] = {
      ...db.services[idx],
      ...s,
      price: s.price !== undefined ? Number(s.price) : db.services[idx].price,
      durationMinutes: s.durationMinutes !== undefined ? Number(s.durationMinutes) : db.services[idx].durationMinutes
    };

    writeDB(db);
    res.json({ success: true, service: db.services[idx] });
  });

  app.delete("/api/services/:id", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });

    db.services = db.services.filter((s: any) => s.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
  });

  // PROFESSIONALS
  app.get("/api/professionals", (req, res) => {
    res.json(db.professionals || []);
  });

  app.post("/api/professionals", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });

    const p = req.body;
    if (!p.name || !p.role) return res.status(400).json({ error: "Nome e cargo obrigatórios" });

    const newProf: Professional = {
      id: "prof-" + Date.now(),
      name: p.name,
      role: p.role,
      avatar: p.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
      bio: p.bio || "",
      rating: 5.0,
      ratingCount: 1,
      active: true,
      servicesHandled: Array.isArray(p.servicesHandled) ? p.servicesHandled : [],
      workingHours: p.workingHours || {
        "1": { start: "09:00", end: "19:00", active: true },
        "2": { start: "09:00", end: "19:00", active: true },
        "3": { start: "09:00", end: "19:00", active: true },
        "4": { start: "09:00", end: "19:00", active: true },
        "5": { start: "09:00", end: "19:00", active: true },
        "6": { start: "09:00", end: "17:00", active: true },
        "0": { start: "10:00", end: "14:00", active: false }
      }
    };

    db.professionals.push(newProf);
    writeDB(db);
    res.json({ success: true, professional: newProf });
  });

  app.put("/api/professionals/:id", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });

    const id = req.params.id;
    const body = req.body;
    const idx = db.professionals.findIndex((p: any) => p.id === id);
    if (idx === -1) return res.status(404).json({ error: "Profissional não encontrado" });

    db.professionals[idx] = {
      ...db.professionals[idx],
      ...body
    };

    writeDB(db);
    res.json({ success: true, professional: db.professionals[idx] });
  });

  app.delete("/api/professionals/:id", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });

    db.professionals = db.professionals.filter((p: any) => p.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
  });

  // BOOKINGS (Live conflicting checks implemented!)
  app.get("/api/bookings", (req, res) => {
    const email = req.query.email as string;
    const phone = req.query.phone as string;
    
    // Sort chronologically ascending
    let filtered = [...db.bookings];
    if (email) {
      filtered = filtered.filter(b => b.customerEmail.toLowerCase() === email.toLowerCase());
    } else if (phone) {
      filtered = filtered.filter(b => b.customerPhone === phone);
    }
    
    res.json(filtered.sort((a,b)=>a.date.localeCompare(b.date) || a.time.localeCompare(b.time)));
  });

  app.get("/api/bookings/all", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });
    res.json(db.bookings);
  });

  app.post("/api/bookings", (req, res) => {
    const { customerName, customerPhone, customerEmail, serviceId, professionalId, date, time, notes } = req.body;

    if (!customerName || !customerPhone || !customerEmail || !serviceId || !professionalId || !date || !time) {
      return res.status(400).json({ error: "Campos de agendamento em falta." });
    }

    // 1. Fetch details of service and professional
    const matchedService = db.services.find((s: any) => s.id === serviceId);
    const matchedProf = db.professionals.find((p: any) => p.id === professionalId);

    if (!matchedService || !matchedProf) {
      return res.status(404).json({ error: "Serviço ou Profissional não localizado." });
    }

    // 2. Validate conflict blockings or holidays
    const isDayBlocked = db.blockedDates.some((b: any) => b.date === date && b.allDay);
    if (isDayBlocked) {
      return res.status(409).json({ error: "Este dia encontra-se com bloqueio de atendimentos especial (recesso/folga)." });
    }

    // 3. Check for exact scheduling collision on the same professional, same date, same time
    const checkCollision = db.bookings.some((b: any) => 
      b.status !== "cancelled" &&
      b.professionalId === professionalId &&
      b.date === date &&
      b.time === time
    );

    if (checkCollision) {
      return res.status(409).json({ error: "Desculpe, este horário acabou de ser agendado por outro cliente com o profissional selecionado. Por favor, selecione outro horário." });
    }

    // 4. Register client dynamically if not listed
    const customerExists = db.customers.some((c: any) => c.email.toLowerCase() === customerEmail.toLowerCase());
    if (!customerExists) {
      const newCustomer: CustomerProfile = {
        id: "cust-" + Date.now(),
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        createdAt: new Date().toISOString(),
        whatsappEnabled: true,
        smsEnabled: false
      };
      db.customers.push(newCustomer);
    }

    // Create the booking entry
    const newBooking: Booking = {
      id: "book-" + Date.now(),
      customerName,
      customerPhone,
      customerEmail,
      serviceId,
      serviceName: matchedService.name,
      servicePrice: matchedService.price,
      professionalId,
      professionalName: matchedProf.name,
      date,
      time,
      durationMinutes: matchedService.durationMinutes,
      status: "confirmed",
      createdAt: new Date().toISOString(),
      notes: notes || "",
      remindersSent: false,
      rescheduledCount: 0
    };

    db.bookings.push(newBooking);
    writeDB(db);

    res.json({ success: true, booking: newBooking });
  });

  // UPDATE BOOKING STATUS / CANCEL / RESCHEDULE
  app.put("/api/bookings/:id", (req, res) => {
    const id = req.params.id;
    const { status, date, time, notes } = req.body;

    const idx = db.bookings.findIndex((b: any) => b.id === id);
    if (idx === -1) return res.status(404).json({ error: "Agendamento não localizado" });

    // Validate if rescheduling causes a conflict
    if ((date && date !== db.bookings[idx].date) || (time && time !== db.bookings[idx].time)) {
      const targetDate = date || db.bookings[idx].date;
      const targetTime = time || db.bookings[idx].time;
      const profId = db.bookings[idx].professionalId;

      const isCollision = db.bookings.some((b: any) => 
        b.id !== id &&
        b.status !== "cancelled" &&
        b.professionalId === profId &&
        b.date === targetDate &&
        b.time === targetTime
      );

      if (isCollision) {
        return res.status(409).json({ error: "O novo horário selecionado colide com um agendamento existente deste profissional." });
      }

      db.bookings[idx].date = targetDate;
      db.bookings[idx].time = targetTime;
      db.bookings[idx].rescheduledCount = (db.bookings[idx].rescheduledCount || 0) + 1;
    }

    if (status) {
      db.bookings[idx].status = status;
    }
    if (notes !== undefined) {
      db.bookings[idx].notes = notes;
    }

    writeDB(db);
    res.json({ success: true, booking: db.bookings[idx] });
  });

  // BLOCKED DATES
  app.get("/api/blocked-dates", (req, res) => {
    res.json(db.blockedDates || []);
  });

  app.post("/api/blocked-dates", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });

    const { date, reason, allDay } = req.body;
    if (!date || !reason) return res.status(400).json({ error: "Data e justificativa obrigatórias" });

    const newBlock: BlockedDate = {
      id: "block-" + Date.now(),
      date,
      reason,
      allDay: allDay !== undefined ? !!allDay : true
    };

    db.blockedDates.push(newBlock);
    writeDB(db);
    res.json({ success: true, block: newBlock });
  });

  app.delete("/api/blocked-dates/:id", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });

    db.blockedDates = db.blockedDates.filter((b: any) => b.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
  });

  // REVIEWS
  app.get("/api/reviews", (req, res) => {
    res.json(db.reviews || []);
  });

  app.post("/api/reviews", (req, res) => {
    const { userName, rating, comment, serviceName } = req.body;
    if (!userName || !rating) return res.status(400).json({ error: "Nome e nota são obrigatórios" });

    const newRev: Review = {
      id: "rev-" + Date.now(),
      userName,
      rating: Number(rating),
      comment: comment || "",
      serviceName: serviceName || "Serviço Geral Estúdio",
      date: new Date().toISOString().split("T")[0]
    };

    db.reviews.unshift(newRev);
    writeDB(db);
    res.json({ success: true, review: newRev });
  });

  // CUSTOMERS PORTS
  app.get("/api/customers", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") return res.status(401).json({ error: "Unauthorized" });
    res.json(db.customers || []);
  });

  app.post("/api/customers/login", (req, res) => {
    const { email, phone } = req.body;
    if (!email) return res.status(400).json({ error: "Informe seu e-mail cadastrado!" });

    const userEmailClean = email.trim().toLowerCase();
    let customer = db.customers.find((c: any) => c.email.toLowerCase() === userEmailClean);

    // If logging in with guest token or first time, simulate auto profile creation to avoid friction!
    if (!customer) {
      customer = {
        id: "cust-" + Date.now(),
        name: email.split("@")[0], // Friendly name generator
        email: userEmailClean,
        phone: phone || "11999998888",
        createdAt: new Date().toISOString(),
        whatsappEnabled: true,
        smsEnabled: false
      };
      db.customers.push(customer);
      writeDB(db);
    }

    res.json({ success: true, customer });
  });

  // ADMIN CREDENTIAL CHECK
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    if (username === db.adminUser.username && password === db.adminUser.password) {
      res.json({ success: true, token: "admin-token-123" });
    } else {
      res.status(401).json({ error: "Acesso administrativo incorreto. Tente admin / 123" });
    }
  });

  // DASHBOARD STATISTICS
  app.get("/api/admin/stats", (req, res) => {
    const auth = req.headers.authorization;
    if (auth !== "Bearer admin-token-123") {
      return res.status(401).json({ error: "Acesso administrativo não autorizado" });
    }

    const bookingsList: Booking[] = db.bookings || [];
    const activeBookings = bookingsList.filter(b => b.status !== "cancelled");

    const totalClients = (db.customers || []).length;
    const totalBookings = bookingsList.length;
    const pendingBookingsCount = bookingsList.filter(b => b.status === "pending").length;

    // Monthly cumulative revenue logic
    const monthlyRevenue = activeBookings.reduce((sum, b) => sum + b.servicePrice, 0);

    // Services visual rankings
    const servicesRanking: Record<string, { count: number; revenue: number }> = {};
    activeBookings.forEach(booking => {
      const sName = booking.serviceName || "Estética S/N";
      if (!servicesRanking[sName]) {
        servicesRanking[sName] = { count: 0, revenue: 0 };
      }
      servicesRanking[sName].count += 1;
      servicesRanking[sName].revenue += booking.servicePrice;
    });

    const topServices = Object.entries(servicesRanking)
      .map(([name, r]) => ({ name, count: r.count, revenue: r.revenue }))
      .sort((a,b) => b.count - a.count)
      .slice(0, 5);

    // Timeline calculation based on last 7 weekdays for visual graphs
    const bookingsByDayMap: Record<string, { count: number; revenue: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const temp = new Date();
      temp.setDate(temp.getDate() - i);
      const dateKey = temp.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
      bookingsByDayMap[dateKey] = { count: 0, revenue: 0 };
    }

    bookingsList.forEach(booking => {
      try {
        const dObj = new Date(booking.date + "T00:00:00");
        const dateKey = dObj.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
        if (bookingsByDayMap[dateKey] !== undefined) {
          bookingsByDayMap[dateKey].count += 1;
          if (booking.status !== "cancelled") {
            bookingsByDayMap[dateKey].revenue += booking.servicePrice;
          }
        }
      } catch (err) {}
    });

    const bookingsByDay = Object.entries(bookingsByDayMap).map(([day, val]) => ({
      day,
      count: val.count,
      revenue: Number(val.revenue.toFixed(2))
    }));

    const stats: DashboardStats = {
      totalClients,
      totalBookings,
      monthlyRevenue,
      pendingBookingsCount,
      topServices,
      bookingsByDay
    };

    res.json(stats);
  });

  // Client Side Build Rendering integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Scheduling Server listening at http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Express dev server failed to start:", err);
  process.exit(1);
});

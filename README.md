# 🌅 Sunrise Salon – AI Voice Receptionist

> **PorsAI Forward Deployed Engineer Intern Assignment**  
> An autonomous, real-time, browser-based AI Voice Receptionist for **Sunrise Salon**, Indiranagar, Bengaluru. Built using 100% open-source models, modern WebRTC streaming, and deterministic database booking guardrails.

---

## 📋 Table of Contents
- [1. Overview & Key Capabilities](#1-overview--key-capabilities)
- [2. System Architecture](#2-system-architecture)
- [3. Technology Stack](#3-technology-stack)
- [4. Salon Business Information](#4-salon-business-information)
- [5. Project Structure](#5-project-structure)
- [6. Environment Variables](#6-environment-variables)
- [7. Setup & Run Guide (Windows PowerShell)](#7-setup--run-guide-windows-powershell)
- [8. Database & Anti-Double-Booking Guardrails](#8-database--anti-double-booking-guardrails)
- [9. REST API Documentation](#9-rest-api-documentation)
- [10. LiveKit & Groq Configuration](#10-livekit--groq-configuration)
- [11. Testing & Verification](#11-testing--verification)
- [12. Visual Walkthrough & UI Layouts](#12-visual-walkthrough--ui-layouts)
- [13. Production Deployment Guide](#13-production-deployment-guide)

---

## 1. Overview & Key Capabilities

Sunrise Salon's AI Voice Receptionist (**Tara**) allows customers to open the salon website, tap **Call AI Receptionist**, speak naturally using their microphone, and hear spoken voice responses in real time.

### ✨ Highlights
- **Natural Voice Conversations:** Speak in plain English or Indian English. No robotic dial-pads or numbered phone trees.
- **Deterministic Booking:** The AI **never** guesses prices, availability, or slots. It executes backend Python tools against PostgreSQL and only confirms bookings once ACID-committed.
- **Strict Schedule Enforcement:** Enforces 30-minute slots in the **Asia/Kolkata (IST)** timezone, stylist working hours, Sunday closures, and non-working days.
- **Anti-Collision Concurrency:** Uses PostgreSQL row-level locking (`with_for_update()`) and transaction isolation to prevent double bookings even under simultaneous booking attempts.
- **Live Voice Interruption:** Uses Silero VAD (Voice Activity Detection); if the customer starts speaking while Tara is speaking, she immediately stops and listens.
- **Policy Adherence:** Free cancellations or rescheduling are allowed strictly up to 2 hours before the appointment.
- **Anti-Hallucination & Prompt Guardrails:** Tara refuses to invent discounts, politely explains that the salon does **not** provide nail art, waxing, tattoos, or makeup, and resists prompt injection attempts.

---

## 2. System Architecture

```
                  ┌──────────────────────────────────────────────┐
                  │             Customer's Web Browser           │
                  │   (React + Vite + Tailwind CSS + WebRTC)     │
                  └──────────────────────┬───────────────────────┘
                                         │
                         Audio Stream    │   REST / WebSocket
                           (WebRTC)      │   Control Channel
                                         ▼
                  ┌──────────────────────────────────────────────┐
                  │          FastAPI Voice Gateway & Agent       │
                  │              (Port 8000 / WebRTC)            │
                  └──────┬───────────────┬────────────────┬──────┘
                         │               │                │
                         ▼               ▼                ▼
                  ┌─────────────┐ ┌─────────────┐ ┌──────────────┐
                  │ 1. STT      │ │ 2. LLM      │ │ 4. TTS       │
                  │ Groq        │ │ Groq Llama  │ │ Kokoro-ONNX  │
                  │ Whisper     │ │ 3.3-70B     │ │ / Piper /    │
                  │ Large-v3    │ │ with Tools  │ │ LiveKit TTS  │
                  └─────────────┘ └──────┬──────┘ └──────────────┘
                                         │
                                         │ Tool Calling (ACID Tx)
                                         ▼
                  ┌──────────────────────────────────────────────┐
                  │     PostgreSQL Database (SQLAlchemy 2.0)     │
                  │  • Anita Rao (Mon-Sat 10 AM-2 PM)            │
                  │  • Rahul Shetty (Tue, Thu, Sat 4 PM-8 PM)    │
                  │  • Kavya Nair (Mon, Wed, Fri 9 AM-1 PM)      │
                  │  • 30-min slots • Row-level locks • IST TZ   │
                  └──────────────────────────────────────────────┘
```

---

## 3. Technology Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS | Custom palette, glassmorphism, responsive for mobile & desktop |
| **Backend API** | Python FastAPI, Uvicorn, Pydantic v2 | High-performance async REST framework |
| **Database** | PostgreSQL 16 (psycopg3) / SQLite (Dev) | ACID transactions, row-level locks, indexed slots |
| **ORM** | SQLAlchemy 2.0 | Declarative models, relationship mapping |
| **Voice Agent** | LiveKit Agents (`livekit-agents` 1.8+) | Low-latency WebRTC bidirectional audio |
| **Speech-to-Text** | Whisper Large-v3 (via Groq API / local) | Ultra-fast open-source transcription |
| **LLM** | Llama 3.3 70B Versatile (via Groq) | Open-source intelligence with structured tool calling |
| **Text-to-Speech** | Kokoro-ONNX / Piper / LiveKit TTS | Natural, warm Indian-English voice cadence |
| **Interruption** | Silero VAD (Voice Activity Detection) | Instant speech cutoff (<500ms latency) |
| **Containerization** | Docker & Docker Compose | Multi-container setup for Database, Backend & Frontend |

---

## 4. Salon Business Information

- **Salon Name:** Sunrise Salon
- **Address:** 12 Lake Road, Indiranagar, Bengaluru, Karnataka 560038
- **Timezone:** `Asia/Kolkata` (IST)
- **Operating Hours:** Monday to Saturday: 9:00 AM – 8:00 PM (Closed on Sundays)
- **Appointment Duration:** Exactly 30 minutes
- **Cancellation Policy:** Free cancellation or rescheduling available until **2 hours** before the slot.
- **Payment Methods:** Cash, UPI (GPay, PhonePe, Paytm), and Credit/Debit cards.
- **Parking:** Dedicated street parking available outside along Lake Road.
- **Late Arrivals:** More than 15 minutes late may require rescheduling.
- **Discounts/Memberships:** None available; pricing is transparent and fixed.

### Resident Stylist Roster & Schedules
| Stylist | Role & Speciality | Working Days | Working Hours (IST) | Handled Services |
| :--- | :--- | :--- | :--- | :--- |
| **Anita Rao** | Senior Stylist & Director (Precision Cuts & Styling) | Monday – Saturday | 10:00 AM – 2:00 PM | Women's Cut (₹600), Men's Cut (₹400), Blow Dry (₹500) |
| **Rahul Shetty** | Colorist & Scalp Specialist (Colour & Hair Spa) | Tue, Thu, Sat | 4:00 PM – 8:00 PM | Hair Colour (From ₹2,500*), Hair Spa (₹1,200) |
| **Kavya Nair** | Lead Aesthetician (Facials & Skin Clean-ups) | Mon, Wed, Fri | 9:00 AM – 1:00 PM | Facial (₹1,500), Clean-up (₹800) |

### Non-Offered Services (Strictly Enforced)
Sunrise Salon does **NOT** provide:
- ❌ Nail art
- ❌ Waxing
- ❌ Bridal or party makeup
- ❌ Tattoos
- ❌ Home salon services

---

## 5. Project Structure

```
PorsAI-Voice-Agent/
├── .env.example                  # Template of required environment variables
├── .gitignore                    # Git ignore file protecting keys, caches & db files
├── docker-compose.yml            # Docker Compose (PostgreSQL + Backend + Frontend)
├── sunrise_salon.db              # Local SQLite database (pre-seeded for instant dev)
├── README.md                     # Comprehensive documentation
│
├── frontend/                     # React + Vite + Tailwind CSS Application
│   ├── public/                   # Static assets & favicons
│   ├── src/
│   │   ├── api/
│   │   │   └── salonApi.js       # Client API connector to FastAPI backend
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Glassmorphism navbar with Call AI CTA
│   │   │   ├── Hero.jsx          # Hero section with salon imagery & trust points
│   │   │   ├── Services.jsx      # Filterable services grid & non-offered disclaimer
│   │   │   ├── Stylists.jsx      # Stylist profiles and working schedule cards
│   │   │   ├── HowItWorks.jsx    # 4-step voice booking explanation
│   │   │   ├── FAQ.jsx           # Expandable accordion FAQ
│   │   │   ├── Footer.jsx        # Address, opening hours, contact details
│   │   │   ├── VoiceModal.jsx    # Real-time WebRTC voice interface & waveform
│   │   │   └── BookingModal.jsx  # Direct appointment booking & cancellation modal
│   │   ├── data/
│   │   │   └── salonData.js      # Central business definitions
│   │   ├── App.jsx               # Master application layout
│   │   ├── index.css             # Tailwind setup, fonts & custom scrollbars
│   │   └── main.jsx              # React DOM entry point
│   ├── Dockerfile                # Multi-stage Nginx production build
│   ├── nginx.conf                # Nginx proxy configuration
│   ├── package.json              # Frontend npm dependencies
│   ├── tailwind.config.js        # Salon color palette configuration
│   └── vite.config.js            # Vite bundler configuration (port 3000)
│
├── backend/                      # Python FastAPI Application
│   ├── app/
│   │   ├── api/
│   │   │   ├── appointments.py   # Availability, booking, reschedule & cancel endpoints
│   │   │   ├── services.py       # Services list endpoint
│   │   │   ├── stylists.py       # Stylists schedule endpoint
│   │   │   └── voice.py          # LiveKit WebRTC tokens & voice interaction endpoint
│   │   ├── core/
│   │   │   ├── config.py         # Pydantic settings & environment configuration
│   │   │   └── database.py       # SQLAlchemy engine & session manager
│   │   ├── models/
│   │   │   ├── appointment.py    # Appointment table model with collision index
│   │   │   ├── service.py        # Service table model
│   │   │   └── stylist.py        # Stylist table model
│   │   ├── schemas/
│   │   │   ├── appointment.py    # Pydantic schemas for booking & availability
│   │   │   ├── service.py        # Service response schemas
│   │   │   └── stylist.py        # Stylist response schemas
│   │   ├── services/
│   │   │   ├── booking_service.py# Concurrency locks, 30m slots, timezone & rules
│   │   │   └── seed_data.py      # Database auto-seeder for Anita, Rahul & Kavya
│   │   └── main.py               # FastAPI entry point & lifespan events
│   ├── tests/
│   │   ├── conftest.py           # Pytest test database fixtures
│   │   └── test_booking.py       # 8 unit/integration tests for booking rules
│   ├── Dockerfile                # Production Python container build
│   └── requirements.txt          # Python dependencies
│
└── voice_agent/                  # Voice AI Receptionist Engine
    ├── agent.py                  # LiveKit WebRTC pipeline worker
    ├── prompts.py                # Salon system prompt & guardrails
    ├── tools.py                  # Function calling definitions bound to database
    ├── llm_engine.py             # Groq Llama 3 inference engine with fallback
    └── test_voice_agent.py       # Unittest suite for voice logic & guardrails
```

---

## 6. Environment Variables

Create a `.env` file in the project root:

```env
# ========================================================
# DATABASE CONFIGURATION
# ========================================================
# For local instant development without Docker:
DATABASE_URL=sqlite:///./sunrise_salon.db

# For production PostgreSQL:
# DATABASE_URL=postgresql+psycopg://sunrise_user:sunrise_password@localhost:5432/sunrise_salon
POSTGRES_USER=sunrise_user
POSTGRES_PASSWORD=sunrise_password
POSTGRES_DB=sunrise_salon
POSTGRES_PORT=5432

# ========================================================
# SALON BUSINESS RULES
# ========================================================
SALON_NAME="Sunrise Salon"
SALON_TIMEZONE="Asia/Kolkata"
APPOINTMENT_DURATION_MINUTES=30
CANCELLATION_MIN_HOURS_BEFORE=2
ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"

# ========================================================
# OPEN-SOURCE AI & WEBRTC VOICE KEYS
# ========================================================
# Get your free key at https://console.groq.com/
GROQ_API_KEY=gsk_your_groq_api_key_here

# Get your free project credentials at https://cloud.livekit.io/
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
```

---

## 7. Setup & Run Guide (Windows PowerShell)

### Prerequisites
- **Node.js:** v18+ or v22+
- **Python:** 3.12+ or 3.14+
- **Docker Desktop** (Optional, for running PostgreSQL in container)

### Step 1: Clone & Navigate
```powershell
cd c:\Users\tadur\OneDrive\Desktop\PorsAI-Voice-Agent
```

### Step 2: Install Python Backend Dependencies
```powershell
pip install -r backend/requirements.txt
pip install livekit livekit-agents livekit-api livekit-plugins-silero livekit-plugins-groq livekit-plugins-openai kokoro-onnx soundfile
```

### Step 3: Start the FastAPI Backend
Open a terminal and run:
```powershell
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
- API Docs: **[http://localhost:8000/docs](http://localhost:8000/docs)**
- Health Check: **[http://localhost:8000/health](http://localhost:8000/health)**

### Step 4: Install & Start the React Frontend
Open a second terminal and run:
```powershell
cd frontend
npm install
npm run dev
```
- Web Application: **[http://localhost:3000](http://localhost:3000)**

### Step 5: (Optional) Run with Full Docker Compose
```powershell
docker compose up --build -d
```
Starts PostgreSQL, FastAPI backend, and Nginx frontend in coordinated containers.

---

## 8. Database & Anti-Double-Booking Guardrails

The database schema strictly guarantees:
1. **Row-Level Locking (`with_for_update()`):**
   When checking whether a slot is free, the transaction locks any overlapping active appointments for that stylist. No two customers can ever reserve the same slot concurrently.
2. **Composite Collision Index:**
   `Index("idx_stylist_slot", "stylist_id", "start_time")` ensures immediate $O(1)$ collision checks.
3. **Timezone Awareness:**
   All datetimes are normalized to `Asia/Kolkata` (+05:30) before storage and slot verification.
4. **Enforced 2-Hour Cancellation Rule:**
   Calculates `(appointment_start_time - current_time_ist) >= 2 hours`. Attempted cancellations within 2 hours are rejected with `HTTP 400 Bad Request`.

---

## 9. REST API Documentation

Interactive Swagger documentation is available at **`http://localhost:8000/docs`**.

### 1. `GET /api/services`
Returns all 7 services, categorized with price in INR and duration.

### 2. `GET /api/stylists`
Returns all 3 resident stylists, their active days, and working hours.

### 3. `GET /api/availability`
Checks available 30-minute slots.
- **Parameters:**
  - `stylist_id`: `anita-rao` | `rahul-shetty` | `kavya-nair`
  - `target_date`: `YYYY-MM-DD`
- **Sample Response:**
```json
{
  "date": "2026-11-25",
  "stylist_id": "anita-rao",
  "stylist_name": "Anita Rao",
  "working_hours": "10:00 AM – 2:00 PM (Mon–Sat)",
  "is_open": true,
  "available_slots": ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30"],
  "booked_slots": []
}
```

### 4. `POST /api/appointments`
Creates a confirmed booking with collision prevention.
- **Sample Request:**
```json
{
  "customer_name": "Priya Sharma",
  "customer_phone": "+91 98765 43210",
  "service_id": "womens-haircut",
  "stylist_id": "anita-rao",
  "start_time": "2026-11-25T11:00:00+05:30"
}
```
- **Sample Response (201 Created):**
```json
{
  "id": 1,
  "reference": "SR-936027",
  "customer_name": "Priya Sharma",
  "customer_phone": "+919876543210",
  "service_name": "Women's Haircut",
  "stylist_name": "Anita Rao",
  "price": "₹600",
  "start_time_ist": "2026-11-25 11:00 AM",
  "end_time_ist": "2026-11-25 11:30 AM",
  "status": "CONFIRMED"
}
```

### 5. `GET /api/appointments/lookup?phone=9876543210`
Looks up bookings for a customer by matching phone number.

### 6. `POST /api/appointments/{id}/cancel`
Cancels a booking (rejects if less than 2 hours before start time).

### 7. `GET /api/voice/token`
Generates a signed JWT WebRTC access token for LiveKit voice rooms.

### 8. `POST /api/voice/interact`
Receives conversation turns and returns Tara's spoken response after running tool calls against the database.

---

## 10. LiveKit & Groq Configuration

### Setting Up Groq (Fast Open-Source STT & LLM)
1. Sign in to [console.groq.com](https://console.groq.com/).
2. Create an API key under **API Keys**.
3. Add to your `.env`:
   ```bash
   GROQ_API_KEY=gsk_your_actual_key_here
   ```
4. This unlocks **Llama 3.3 70B** for salon reasoning and **Whisper Large-v3** for voice transcription.

### Setting Up LiveKit Cloud (WebRTC Audio)
1. Sign up for a free project at [cloud.livekit.io](https://cloud.livekit.io/).
2. Copy your **WebSocket URL**, **API Key**, and **API Secret**.
3. Add to your `.env`:
   ```bash
   LIVEKIT_URL=wss://your-project.livekit.cloud
   LIVEKIT_API_KEY=your_key
   LIVEKIT_API_SECRET=your_secret
   ```
4. Run the background voice worker in PowerShell:
   ```powershell
   python voice_agent/agent.py dev
   ```

---

## 11. Testing & Verification

### Running All Automated Tests
Open Windows PowerShell in the project root:

#### 1. Backend Business Rules & Concurrency Tests
```powershell
python -m pytest backend/tests -v
```
**Tests Covered:**
- `test_get_services`: All 7 services and prices
- `test_get_stylists`: Stylist profiles & schedules
- `test_availability_sunday_closed`: Sunday closed validation
- `test_availability_stylist_off_day`: Rahul unavailable on Monday
- `test_successful_booking`: Valid 30-min booking with reference
- `test_double_booking_conflict`: 409 Conflict when same slot is booked twice
- `test_booking_outside_working_hours`: Anita outside 10 AM–2 PM rejected
- `test_reschedule_and_cancellation`: Reschedule and 2-hour cancellation rule

#### 2. Voice Agent Intelligence Tests
```powershell
python -m unittest voice_agent/test_voice_agent.py -v
```
**Tests Covered:**
- `test_availability_tool_direct`: Tool returns live slots
- `test_booking_tool_direct`: Tool creates database appointment
- `test_receptionist_ai_non_offered_services`: Refuses nail art/waxing
- `test_receptionist_ai_sunday_closure`: Answers Sunday is closed
- `test_receptionist_ai_stylist_schedule`: Accurately states working hours

---

## 12. Visual Walkthrough & UI Layouts

### A. Homepage (Hero & Navigation)
- Navigation bar with branding, links, and animated **Call AI Receptionist** pill button.
- Hero section with high-res salon photo, trust badges (30-min slots, zero wait time, 2-hr cancellation), and direct CTAs.

### B. Interactive Voice Call Modal (`VoiceModal.jsx`)
- Tapping **Call AI Receptionist** requests microphone permissions.
- Animated multi-bar sound wave displays speaking/listening state.
- **Interrupt Tara** button allows immediate voice interruption.
- Live transcript displays customer and receptionist turns in real time.
- Text input fallback allows typing if in a quiet or noisy environment.

### C. Services & Roster Sections
- Category filters: *All*, *Hair*, *Colour & Spa*, *Skincare*.
- Stylist profiles for **Anita Rao**, **Rahul Shetty**, and **Kavya Nair** with exact schedules and direct booking triggers.
- Prominent banner explicitly stating non-offered services (nail art, waxing, makeup, tattoos, home services).

---

## 13. Production Deployment Guide

### Deploying with Docker Compose (Recommended)
1. Ensure `.env` is configured with production secrets and database credentials.
2. Build and start all services:
   ```bash
   docker compose up --build -d
   ```
3. PostgreSQL runs on port `5432`, FastAPI backend on port `8000`, and Nginx frontend on port `3000`.

### Deploying Frontend to Vercel / Netlify
1. Build folder: `frontend`
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set environment variable: `VITE_API_URL=https://your-backend-api.com`

### Deploying Backend to Cloud (Render / Railway / AWS EC2)
1. Root directory: `backend`
2. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Attach managed PostgreSQL instance and set `DATABASE_URL`.

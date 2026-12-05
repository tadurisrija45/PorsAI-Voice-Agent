# PorsAI - Sunrise Salon AI Voice Receptionist

An AI-powered salon website with a voice receptionist named **Tara**. Customers can explore salon services, check stylist availability, book appointments, manage bookings, and interact with the AI receptionist.

## Project Overview

Sunrise Salon combines a customer-facing React website, a FastAPI booking backend, an SQLite database, and a LiveKit-powered AI voice receptionist.

### Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 18, Vite 6, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Voice infrastructure | LiveKit Agents |
| Speech-to-Text | Faster Whisper (local), Silero VAD |
| AI language model | Google Gemini |
| Text-to-Speech | Microsoft Edge TTS |
| API communication | HTTPX |
| Testing | Pytest |

## Features

### Customer Website

- Home page with salon information and service highlights.
- Voice receptionist page for interacting with Tara.
- Service listings and pricing.
- Appointment booking interface.
- Stylist profiles and availability information.
- Appointment lookup and management.
- About and contact pages.
- Admin dashboard for salon operations.

### AI Voice Receptionist - Tara

Tara is designed to assist customers with:

- Answering questions about salon services and pricing.
- Checking stylist availability.
- Booking appointments through backend tools.
- Looking up existing appointments.
- Cancelling appointments.
- Rescheduling appointments.

The voice agent uses LiveKit for real-time audio communication, local Faster Whisper for speech recognition, Silero for voice activity detection, Gemini for conversational responses, and Edge TTS for speech output.

### Backend and Booking Management

- FastAPI REST API.
- SQLAlchemy database models.
- Appointment availability validation.
- Stylist and service information.
- Booking conflict prevention.
- Appointment cancellation and rescheduling.
- Admin dashboard data.
- Automated backend tests.

## System Architecture

```text
Customer Browser
       |
       v
React Website
       |
       +----------------------+
       |                      |
       v                      v
FastAPI Backend         LiveKit Cloud
       |                      |
       v                      v
SQLite Database         Tara Voice Agent
                              |
                    +---------+---------+
                    |         |         |
                    v         v         v
                 Whisper   Gemini    Edge TTS
                    |
                 Silero VAD
                              |
                              v
                     LiveKit Agent Tools
                              |
                              v
                       FastAPI APIs
                              |
                              v
                       SQLite Database
```

The voice agent uses LiveKit tools to communicate with the FastAPI appointment APIs. The backend stores appointment data in SQLite.

## Salon Information

| Detail | Information |
|---|---|
| Salon | Sunrise Salon |
| AI Receptionist | Tara |
| Address | 12 Lake Road, Indiranagar, Bengaluru |
| Timezone | Asia/Kolkata (IST) |
| Working days | Monday to Saturday |
| Opening hours | 9:00 AM - 8:00 PM |
| Sunday | Closed |
| Appointment duration | 30 minutes |
| Cancellation notice | At least 2 hours |
| Payment methods | UPI, Cash, Card |

### Stylists and Schedules

| Stylist | Services | Availability |
|---|---|---|
| Anita Rao | Haircut, Blow Dry | Monday-Saturday, 10 AM-2 PM |
| Rahul Shetty | Hair Colour, Hair Spa | Tuesday, Thursday, Saturday, 4 PM-8 PM |
| Kavya Nair | Facial, Clean-up | Monday, Wednesday, Friday, 9 AM-1 PM |

### Services and Pricing

| Service | Price |
|---|---:|
| Women's Haircut | INR 600 |
| Men's Haircut | INR 400 |
| Blow Dry | INR 500 |
| Hair Colour | From INR 2,500 |
| Hair Spa | INR 1,200 |
| Facial | INR 1,500 |
| Clean-up | INR 800 |

## Application Pages

The website includes the following nine pages:

| Page | Route |
|---|---|
| Home | `/` |
| Voice Receptionist | `/voice-receptionist` |
| Services | `/services` |
| Booking | `/book` |
| Team | `/team` |
| My Appointments | `/my-appointments` |
| About | `/about` |
| Contact | `/contact` |
| Admin Dashboard | `/admin` |

## Project Structure

```text
PorsAI-Voice-Agent/
|
|-- .env.example
|-- .gitignore
|-- pytest.ini
|-- README.md
|
|-- backend/
|   |-- requirements.txt
|   |-- app/
|   |   |-- __init__.py
|   |   |-- main.py
|   |   |-- config.py
|   |   |-- database.py
|   |   |-- models/
|   |   |-- schemas/
|   |   |-- routers/
|   |   |-- services/
|   |
|   |-- tests/
|       |-- conftest.py
|       |-- test_appointments.py
|       |-- test_health.py
|
|-- frontend/
|   |-- package.json
|   |-- package-lock.json
|   |-- index.html
|   |-- vite.config.js
|   |-- tailwind.config.js
|   |-- postcss.config.js
|   |-- src/
|       |-- App.jsx
|       |-- main.jsx
|       |-- index.css
|       |-- components/
|       |-- data/
|       |-- pages/
|       |-- services/
|
|-- voice_agent/
    |-- agent.py
    |-- edge_tts_plugin.py
    |-- local_stt.py
    |-- prompts.py
    |-- tools.py
    |-- gemini_audio_stt.py
    |-- tts_manager.py
    |-- requirements.txt
```

## Design System

The website follows a warm, modern salon design.

| Element | Value |
|---|---|
| Warm Cream | `#F8EBDD` |
| Terracotta | `#D98B73` |
| Sage Green | `#6F8065` |
| Charcoal | `#292D28` |
| Heading font | Playfair Display |
| Body font | Plus Jakarta Sans |

## Getting Started

### Prerequisites

- Python 3.12
- Node.js 20 or later
- npm
- Git

### 1. Clone the Repository

```powershell
git clone YOUR_GITHUB_REPOSITORY_URL
cd PorsAI-Voice-Agent
```

### 2. Configure Environment Variables

Create your local environment file from the example:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your own credentials and configuration.

Required integrations for the voice agent include:

- Google Gemini API key.
- LiveKit server URL.
- LiveKit API key.
- LiveKit API secret.

Never publish your `.env` file or private API credentials.

### 3. Backend Setup

Activate your Python virtual environment or create one:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```powershell
pip install -r backend/requirements.txt
pip install -r voice_agent/requirements.txt
```

Run backend tests:

```powershell
pytest backend/tests -v
```

Start the FastAPI server:

```powershell
uvicorn backend.app.main:app --reload --port 8000
```

Backend address:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 4. Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend address:

`http://localhost:5173`

Create a production frontend build:

```powershell
npm run build
```

## Voice Agent Configuration

The voice agent uses:

- LiveKit Agents for voice sessions.
- Silero VAD for speech activity detection.
- Faster Whisper for local speech recognition.
- Google Gemini for conversational intelligence.
- Edge TTS with the `en-IN-NeerjaNeural` voice.
- LiveKit native function tools for appointment operations.

The current local speech recognition and Edge TTS implementations are not fully streaming. Speech processing and audio generation can therefore contribute to response latency.

The appointment tools currently use the local backend API address `http://127.0.0.1:8000/api/v1`. Remote deployment requires updating this API address to match the deployed backend.

## Important Security Notes

- Keep API keys and passwords in `.env`.
- Never commit `.env` or database files.
- Use strong secrets and passwords in production.
- Configure HTTPS and secure CORS settings before deployment.
- Review authentication and authorization before exposing admin operations publicly.

## Current Project Status

The project includes the customer website, FastAPI backend, SQLite booking system, appointment management, and Tara voice-agent integration.

Backend tests and frontend production builds can be run using the commands above. Deployment and production configuration should be verified separately before public release.

## Author

Developed as a take-home project for the PorsAI Forward Deployed Engineer Intern opportunity.

**Project:** Sunrise Salon - AI Voice Receptionist

**AI Receptionist:** Tara

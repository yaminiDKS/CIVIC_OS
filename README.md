# 🗳️ CivicOS - National Civic Intelligence Grid

CivicOS is a powerful, AI-driven platform designed to modernize the interaction between citizens and local government. By combining mobile-first citizen reporting with local AI vision models, it creates a transparent and rewarding environment for civic action.

## 🚀 Key Features

### 📢 Smart Citizen Reporting
- **AI Vision Analysis**: Snap a photo of a pothole, garbage spill, or broken light. Gemini AI automatically identifies the issue type and severity.
- **GPS-Tagged Complaints**: Every report is location-aware, ensuring authorities know exactly where to intervene.

### ✨ AI-Verified Good Deeds
- **Impact Tracking**: Users earn points for sustainable activities like **walking, cycling, and planting trees**.
- **Automated Verification**: Uses **Qwen3-VL via Ollama** to verify proof of community service and civic good actions.
- **Civic Rewards**: Points can be redeemed for local perks like metro passes, coffee, or movie tickets.

### 🏛️ Admin Authority Portal
- **Ticket Management**: Comprehensive dashboard for municipal workers to track and fix citizen issues.
- **AI Executive Reports**: One-click aggregate summaries of all civic complaints using private, local AI for municipal planning.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: React Context API + LocalStorage
- **Local AI**: [Ollama](https://ollama.com/) (Qwen3-VL:2b / DeepSeek)
- **Cloud AI**: Google Gemini Pro Vision

## 📁 Directory Structure

```text
civic-os/
├── src/
│   ├── app/                    # Next.js App Router Routes
│   │   ├── admin/              # Authority Admin Dashboard
│   │   ├── api/                # Backend API Endpoints
│   │   │   ├── analyze/        # AI Complaint & Deed Analysis
│   │   │   ├── admin/report/   # AI Aggregate Reporting
│   │   │   └── log/            # Data Logging (Complaints/Login)
│   │   ├── dashboard/          # Citizen Activity Center
│   │   ├── login/              # OTP-based User Auth
│   │   ├── rewards/            # Impact Tracking & History
│   │   └── submit/             # New Complaint Submission
│   ├── components/             # Reusable UI Architecture
│   │   ├── ui/                 # Atomic UI Components (Buttons, Nav)
│   │   └── user/               # Feature Components (Widget, List)
│   ├── context/                # Global State (MockDataContext)
│   └── styles/                 # Theme and Global CSS
├── public/                     # Static Assets & Manifest
├── .agent/                     # AI Workflows and Rules
└── README.md                   # Project Overview
```

## 🚦 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

3. **AI Prerequisites**:
   - Ensure [Ollama](https://ollama.com/) is running locally.
   - Pull the required model: `ollama pull qwen3-vl:2b`

---
*Empowering citizens to build smarter cities.*

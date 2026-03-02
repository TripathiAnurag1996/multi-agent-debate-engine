# Consensus: LinkedIn Multi-Agent Post Generator 🚀

**Consensus** is a high-fidelity LinkedIn content engine that uses a multi-layered AI agent architecture to transform raw ideas into polished, high-impact narratives. Unlike standard AI writers, Consensus deploys an ensemble of specialized agents that "debate" and refine your content until a verified consensus is reached.

---

## 🧠 Architecture Overview

Consensus operates on a **Collaborative Intelligence Protocol**. When you provide a brief, the system initializes five distinct agents, each with a specialized role and a specific weight in the final approval process.

```mermaid
graph TD
    User([User Brief]) --> Creator[Creative Agent]
    Creator -- "Draft v1" --> Debate{Agent Debate}

    subgraph "Expert Ensemble"
        Guardian[Logic Agent]
        BrandVoice[Precision Agent]
        Critic[Critic Agent]
        Engagement[Audience Agent]
    end

    Debate --> Guardian
    Debate --> BrandVoice
    Debate --> Critic
    Debate --> Engagement

    Guardian -- "Feedback/Vote" --> Logic[Weighted Consensus]
    BrandVoice -- "Feedback/Vote" --> Logic
    Critic -- "Feedback/Vote" --> Logic
    Engagement -- "Feedback/Vote" --> Logic

    Logic -- "Rejection (<98%)" --> Creator
    Logic -- "Approval (>=98%)" --> Final[Final Post]
```

---

## 🤖 Agent Breakdown

Our agents aren't just prompts—they are specialized modules with unique non-negotiable mandates.

| Agent                            | Icon | Role            | Key Focus                                                                          |
| :------------------------------- | :--: | :-------------- | :--------------------------------------------------------------------------------- |
| **Creative Agent**               |  ✍️  | The Architect   | Drafts and synthesizes the post. Focuses on originality and initial framing.       |
| **Logic Agent** (Guardian)       |  🛡️  | The Auditor     | Ensures structural hardening, deductive reasoning, and narrative coherence.        |
| **Precision Agent** (BrandVoice) |  🎯  | The Sentinel    | Enforces tone, removes AI-generic fluff, and validates against your Voice Profile. |
| **Critic Agent**                 |  🔍  | Quality Control | Identifies logical gaps, argument weaknesses, and credibility risks.               |
| **Audience Agent**               |  📈  | Engagement Lead | Optimizes hooks, readability, and comment-driving CTAs for LinkedIn.               |

---

## 🔄 The Debate Flow (Round 1 → 5)

Consensus doesn't just write; it iterates. The process unfolds across up to 5 rounds of intense collaborative refinement.

1. **Round 1: Initial Strategy & Hook Design** – The Creator drafts the first version based on your brief.
2. **Round 2: Structural Hardening** – Experts identify early logical gaps and structural weaknesses.
3. **Round 3: Linguistic Polish** – Focus shifts to tone balancing and emotional resonance.
4. **Round 4: Engagement Optimization** – The Audience agent pushes for scroll-stopping hooks.
5. **Round 5: Final Consensus** – The absolute final round for market readiness.

> **Consensus Threshold**: A post is only released if it achieves a **weighted score of 98% or higher** (or 100% in early rounds).

---

## 🛡️ Tone Enforcement System

Maintaining your unique voice is at the core of Consensus. Our system uses a dual-layer approach:

1. **Global Constraints**: Every agent respects your selected Audience and Tone (e.g., "Vulnerable," "Bold," "Educational").
2. **Voice Training**: You can train the AI on your unique brand voice by providing writing samples. The system analyzes:
   - **Tone Score**: Casual vs. Formal spectrum.
   - **Sentence Dynamics**: Average length and pacing.
   - **Linguistic Markers**: Uses analogies, starts with questions, short paragraphs, etc.

---

## 🖼️ Screenshots

### **Meet Your AI Panel**

Directly at the top of the generation page, see the experts ready to work on your post.
![Agent Panel](./public/screenshots/agent_panel.png)

### **Craft Your Post**

Powerful input framing guided by post types and example chips.
![Craft Post](./public/screenshots/craft_post.png)

### **The Multi-Agent Debate**

Watch the agents debate and refine your content in real-time.
![Debate View](./public/screenshots/debate_view.png)

### **Voice Training Center**

Quantify and persist your unique brand voice for consistent results.
![Voice Training](./public/screenshots/voice_training.png)

---

## 🎥 Demo Video

Watch Consensus in action, from first draft to final consensus.
_(Click below to open recording)_
[![Consensus Demo](https://img.shields.io/badge/Watch-Demo-red?style=for-the-badge&logo=play)](./public/dashboard%20video.mp4)

---

## ⚙️ Tech Stack

- **Frontend**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS & Framer Motion
- **AI Engine**: Google Gemini 2.5 Flash
- **Database / Auth**: Supabase
- **State Management**: Zustand
- **Observability**: Sentry & PostHog

---

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 18+
- Supabase Project
- Gemini API Key

### Local Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/consensus.git
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Setup environment variables:
   ```bash
   cp .env.example .env
   # Fill in your GEMINI_API_KEY, SUPABASE_URL, and SUPABASE_ANON_KEY
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

---

## 📍 Roadmap

- [ ] **Multi-Post Campaigns**: Generate 5 related posts from a single long-form article.
- [ ] **External Source Integration**: Input a URL (e.g., Medium or Substack) to derive your brand voice.
- [ ] **Human-in-the-loop**: Edit drafts mid-debate to steer the agents in a new direction.
- [ ] **Platform Expansion**: Specific optimization for X (Twitter) and Threads.

---

Built by [Xenriq Works](https://xenriq.com)

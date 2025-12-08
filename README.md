# AI Tools Activity – Recipe Manager Evaluation

This repository contains the complete source code and documentation for an **AI-assisted tool evaluation** based on a common front‑end problem: building a Recipe Manager web application using **HTML, CSS, JavaScript, and browser `localStorage`**.

The goal of this project is to answer a practical question for software developers:

> *“Given many AI coding tools, which one actually helps most for real front‑end work?”*

---

## Repository Overview

The project is organized under a single root folder so that every experiment is **reproducible, auditable, and comparable**.

```
AI-TOOLS-ACTIVITY/
├── 01-copilot/
├── 02-gemini/
├── 03-cursor/
├── 04-windsurf/
├── 05-chatgpt/
├── 06-claude/
├── 07-replit/
├── README.md
└── docs/
    ├── AI_Tool_Research_Paper.pdf
    └── AI_Tool_Research_Process.pdf
```

- Each `0X-toolname` folder contains a **separate implementation** of the same Recipe Manager app, generated with that specific AI tool (HTML + CSS + JS). 
- The `docs/` folder contains the **research paper** (findings and recommendation) and the **research process document** (detailed methodology and mental model).

---

## Problem Set: Recipe Manager Web App

All tools were asked to implement **exactly the same problem**:

- Home view with a **grid of recipe cards**
- **Search by title** and **difficulty filter** (All / Easy / Medium / Hard)
- **Recipe detail** view with edit/delete
- **Add/Edit form** with basic client‑side validation
- Data stored only in **`localStorage` under a `recipes` key**
- Full **CRUD** (create, read, update, delete)
- **Responsive layout** that works on mobile and desktop
- Seeded with **one personal recipe + 3–5 sample recipes**

This problem exercises real‑world concerns like state management, validation, layout, responsiveness, and code organization.

---

## AI Tools Evaluated

Seven AI-assisted tools were evaluated using this same specification:

- **GitHub Copilot** – IDE‑integrated assistant for VS Code and JetBrains  
- **Google Gemini** – Web-based conversational AI  
- **Cursor** – AI-first IDE with agent mode  
- **Windsurf** – VS Code plugin from the Codeium/Windsurf team  
- **ChatGPT** – Web-based chatbot from OpenAI  
- **Claude** – Web-based chatbot from Anthropic  
- **Replit** – Browser-based IDE with integrated AI

Each folder (`01-copilot` … `07-replit`) corresponds to the implementation produced with that tool.

---

## Evaluation Framework (Summary)

To compare tools fairly, each run was scored on **eight dimensions** with weights based on software craftsmanship priorities:

1. **Feature Completeness (20%)**  
2. **Code Quality & Organization (20%)**  
3. **First-Attempt Success (15%)**  
4. **UI/UX Design Quality (15%)**  
5. **No Console Errors (10%)**  
6. **Development Time (10%)**  
7. **Modularity & Refactorability (5%)**  
8. **Documentation in Code (5%)**

The same prompt and constraints were given to every tool so that differences reflect tool capability, not different instructions.

A detailed scoring matrix and methodology are documented in `docs/AI_Tool_Research_Process.pdf`.

---

## High-Level Findings

- **Claude** achieved the **highest overall score (9.6/10)**, with full feature completeness, clean modular code, strong documentation, and a polished responsive UI.
- **Cursor** ranked close behind with excellent multi‑file architecture and UI, but slower implementation time and more complex IDE/agent setup.
- **ChatGPT, Gemini, and Replit** produced solid first‑attempt implementations with varying strengths in readability, speed, and layout.
- **Copilot** required multiple iterations to reach a fully working solution and was strongest at refactoring existing code rather than generating the full app in one go.
- **Windsurf** failed to deliver a complete, functional Recipe Manager (only static HTML/CSS scaffolding, no full JS logic).

The **recommended tool** for this class of front‑end problems is **Claude**, as justified in the research paper.

---

## How to Run Any Implementation

1. Clone the repository:
```
git clone <your-repo-url>
cd AI-TOOLS-ACTIVITY
```

2. Enter any tool folder, for example:
```
cd 06-claude
```

3. Open `index.html` in your browser (no backend required; everything runs with `localStorage`).

Each implementation is pure front‑end (HTML, CSS, JavaScript) and can be run locally without a server.

---

## Documents

- **Research Paper** – `docs/AI_Tool_Research_Paper.pdf`  
- Problem statement, evaluation framework, scores, and final recommendation.

- **Research Process & Mental Model** – `docs/AI_Tool_Research_Process.pdf`  
- Detailed steps, prompts, observations, and the decision‑making framework used to handle the “paradox of choice” between tools.

---

## Purpose of This Repository

This repository is intended as:

- A **reference implementation** for evaluating AI coding tools on a realistic front‑end task.  
- A **learning resource** for developers who want to compare AI assistants not just by hype, but by measurable results.  
- A **portfolio artifact** demonstrating systematic thinking, tool evaluation, and clean front‑end engineering practices.

Feel free to explore each implementation, adapt the evaluation framework, or reuse the Recipe Manager spec to test other AI tools.

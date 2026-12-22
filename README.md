# ThinkBreak — Interactive Calculus Learning Platform

![ThinkBreak Screenshot](https://github.com/user-attachments/assets/5bd7076b-9213-4d04-a2f5-e25da4252b1f)

### Break Misconceptions. Build Real Understanding.

An interactive calculus reasoning platform that helps students challenge incorrect mathematical beliefs through counterexamples, experiments, reflection, and proof of understanding.

<p align="center">

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-Visit_ThinkBreak-16A34A?style=for-the-badge)](https://think-break.vercel.app)
[![GitHub](https://img.shields.io/badge/GITHUB-Source_Code-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/codewithsami1234/ThinkBreak)

[![Watch Demo](https://img.shields.io/badge/YOUTUBE-Watch_Demo-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/zvSgwST0BXE)
[![Run Locally](https://img.shields.io/badge/RUN_LOCALLY-Installation-2563EB?style=for-the-badge)](#installation)
[![How It Works](https://img.shields.io/badge/EXPLORE-How_It_Works-7C3AED?style=for-the-badge)](#how-it-works)

</p>

---

## Live Demo

**Try ThinkBreak:** [https://think-break.vercel.app](https://think-break.vercel.app)

**Source Code:** [GitHub Repository](https://github.com/codewithsami1234/ThinkBreak)

**Video Demonstration:** [Watch ThinkBreak on YouTube](https://youtu.be/zvSgwST0BXE)



ThinkBreak is designed to help students understand *why* a mathematical idea is correct rather than simply memorize formulas or receive an answer.

The platform follows this learning cycle:

**REASON → DETECT → CHALLENGE → EXPLORE → REBUILD → VERIFY**

---

## Screenshots

<table>
  <tr>
    <td width="50%">
      <img src="docs/images/break-my-thinking.png" alt="ThinkBreak - Break My Thinking" width="100%">
      <br>
      <sub><b>Break My Thinking</b>: Identify misconceptions and examine the reasoning behind mathematical beliefs.</sub>
    </td>
    <td width="50%">
      <img src="docs/images/counterexample-lab.png" alt="ThinkBreak - Counterexample Lab" width="100%">
      <br>
      <sub><b>Counterexample Lab</b>: Explore mathematical ideas through interactive experiments and counterexamples.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/images/understanding-map.png" alt="ThinkBreak - Understanding Map" width="100%">
      <br>
      <sub><b>Understanding Map</b>: Track concept-level progress using evidence from learning activities.</sub>
    </td>
    <td width="50%">
      <img src="docs/images/proof-of-understanding.png" alt="ThinkBreak - Proof of Understanding" width="100%">
      <br>
      <sub><b>Proof of Understanding</b>: Demonstrate conceptual understanding through reasoning and transfer questions.</sub>
    </td>
  </tr>
</table>

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Supported Misconceptions](#supported-misconceptions)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Requirements](#requirements)
- [Installation](#installation)
- [Testing](#testing)
- [Security and Privacy](#security-and-privacy)
- [Current Limitations](#current-limitations)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## Overview

ThinkBreak is an interactive calculus learning platform built around misconception-driven learning.

Traditional learning systems often focus on whether a student selected the correct answer. ThinkBreak goes further by exploring the reasoning behind a student's belief.

It helps students:

- Identify incorrect assumptions about calculus.
- Understand why a misconception is mathematically incorrect.
- Explore numerical and graphical counterexamples.
- Experiment with mathematical concepts.
- Explain their reasoning in their own words.
- Solve a new problem to demonstrate understanding.
- Track their learning progress through evidence-based concept statuses.

ThinkBreak is not simply an answer generator. It is a reasoning-focused learning experience designed to make students question, experiment, and understand.

## Key Features

### 1. Break My Thinking

Students enter a mathematical statement or belief they want to investigate.

The platform analyzes the wording and identifies a potentially related calculus misconception.

When the available evidence is ambiguous, the system can ask a clarifying question rather than immediately treating the diagnosis as certain.

### 2. Misconception X-Ray

Provides an explanation of the detected misconception.

Students can explore:

- What the misconception means.
- Why the reasoning is incorrect.
- The correct mathematical concept.
- A numerical counterexample.
- A graphical explanation.
- A reflection question.

The displayed cue score represents wording-cue coverage, not a probability that the diagnosis is correct.

### 3. Interactive Counterexample Lab

Students investigate mathematical ideas through guided experiments.

The platform includes six experiment areas:

- Constant Function Lab
- Derivative Lab
- Integration Lab
- Function Lab
- Limit Lab
- Product Rule Explorer

Each experiment provides an objective, guided task, reflection question, and completion condition.

### 4. Constant Function Lab

Explore the relationship between a function's value and its derivative.

For a constant function:

\[
f(x)=c
\]

Its derivative is:

\[
f'(x)=0
\]

Students can change the constant and observe that the function's value changes while its derivative remains zero.

### 5. Product Rule Explorer

Investigate why the derivative of a product is not simply the product of the derivatives.

The correct product rule is:

\[
(fg)'=f'g+fg'
\]

The experiment compares the correct result with the incorrect assumption:

\[
(fg)'=f'g'
\]

Students can explore numerical values and observe the difference.

### 6. Proof of Understanding

Completing an experiment is not automatically treated as proof of understanding.

The assessment includes:

- A concept-check question.
- An explanation of the student's reasoning.
- A new transfer problem.

Transfer problems help check whether students can apply the concept in a different situation.

### 7. Understanding Map

Provides a visual overview of concept progress.

Concepts can be represented through evidence-based statuses such as:

- Verified
- Needs Practice
- No Evidence Yet

The map is intended to reflect evidence produced through learning activities rather than guessing a student's understanding.

### 8. Progress and Gamification

ThinkBreak includes a progress system designed to encourage meaningful learning.

It includes:

- XP history.
- Learning streaks.
- Achievements.
- Concept progress.
- Before-and-after learning evidence.
- Recommended next activities.

XP is awarded through defined learning events, with one-time credit rules to avoid repeatedly earning points from the same activity.

### 9. Browser-Based Evaluation

The Evaluation page allows visitors to run the misconception-detection engine against expected test cases directly in the browser.

This makes it easier to inspect the behavior of the rule-based diagnosis system.

## Supported Misconceptions

ThinkBreak currently supports six calculus misconceptions.

| No. | Misconception | Correct Mathematical Idea |
|---|---|---|
| 1 | Zero derivative means zero function value | A constant function can have a nonzero value and a zero derivative. |
| 2 | Derivative of a product is the product of derivatives | Apply the product rule: \(f'g+fg'\). |
| 3 | Zero derivative always means a maximum or minimum | A stationary point does not necessarily represent an extremum. |
| 4 | Definite integrals are always positive areas | Definite integrals represent signed accumulation. |
| 5 | A limit requires the function to be defined at that point | A limit can exist even when the function is undefined at the point. |
| 6 | Every continuous function is differentiable | Continuity does not guarantee differentiability. |

## How It Works

ThinkBreak follows a structured learning journey:

1. **Express a belief:** The student enters a mathematical claim.
2. **Detect:** The system evaluates wording cues and identifies a possible misconception.
3. **Challenge:** The platform explains the incorrect assumption and presents a counterexample.
4. **Explore:** The student investigates the concept through an interactive experiment.
5. **Reflect:** The student explains what they discovered.
6. **Verify:** A concept check and new transfer problem assess understanding.
7. **Track progress:** The Understanding Map and Progress page reflect the available learning evidence.

## Technology Stack

| Component | Technology |
|---|---|
| Framework | Next.js |
| UI Library | React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Mathematical Calculations | TypeScript |
| Graph Visualization | SVG |
| Testing | Vitest |
| State Persistence | Browser localStorage |
| Deployment | Vercel |
| Version Control | Git and GitHub |

## Project Structure

```text
ThinkBreak/
│
├── src/
│   ├── app/
│   │   ├── (app)/
│   │   │   ├── dashboard/
│   │   │   ├── break/
│   │   │   ├── lab/
│   │   │   ├── map/
│   │   │   ├── proof/
│   │   │   ├── progress/
│   │   │   └── evaluation/
│   │   └── page.tsx
│   │
│   ├── components/
│   └── lib/
│       ├── math.ts
│       ├── misconceptions.ts
│       ├── analyze.ts
│       ├── assessment.ts
│       ├── progress.ts
│       └── evalCases.ts
│
├── tests/
├── .env.example
├── .gitignore
├── next.config.mjs
├── package.json
├── package-lock.json
├── tailwind.config.ts
├── vitest.config.ts
├── SETUP.md
├── EVALUATION.md
├── TECHNICAL_OVERVIEW.md
└── README.md
```

## Requirements

Install the following before running ThinkBreak locally:

- Node.js
- npm
- Git

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/codewithsami1234/ThinkBreak.git
```

Move into the project directory:

```bash
cd ThinkBreak
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Start the development server

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

### Windows CMD

```cmd
cd /d path\to\ThinkBreak
npm ci
npm run dev
```

## Testing

ThinkBreak includes automated tests for its core functionality.

### Run the test suite

```bash
npm test
```

### Run the production build

```bash
npm run build
```

The project has previously reported 74 passing unit tests. Test results should be rechecked against the current repository version before making new quality claims.

For additional testing information, see `EVALUATION.md`.

## Security and Privacy

ThinkBreak is designed as a browser-based, single-user learning application.

- Learning progress is stored in browser localStorage.
- No user account is required.
- No server-side personal learning database is used.
- The core misconception-detection engine does not require an external AI API.
- The project does not require paid AI API access for its current core functionality.

Users should understand that browser-local data is associated with the browser and device being used.

## Current Limitations

ThinkBreak is an evolving educational project. Its limitations include:

- The current misconception engine is rule-based, not a trained AI or LLM.
- Diagnosis depends on wording cues, required cues, and veto patterns.
- Cue scores represent cue coverage, not statistical confidence.
- Some valid student explanations or unusual phrasings may not be recognized.
- The explanation checker uses a rubric and repeat detection; it cannot evaluate every possible mathematically correct explanation.
- The current platform focuses on six supported calculus misconceptions.
- Learning progress is stored locally in the browser.
- The platform has not yet been validated through a formal real-student learning-outcomes study.

These limitations are important when interpreting the platform's results.

## Documentation

Additional project documentation:

| Document | Description |
|---|---|
| `SETUP.md` | Project setup and local development instructions |
| `EVALUATION.md` | Evaluation approach and known limitations |
| `TECHNICAL_OVERVIEW.md` | Technical architecture and implementation overview |

## Contributing

Contributions, bug reports, testing feedback, and improvement suggestions are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Run the relevant tests and production build.
5. Submit a pull request describing your changes.

Please avoid committing secrets, private user information, or generated build artifacts.

## License

A license should be added to this repository before others assume that the source code is available for unrestricted reuse.

## Project Links

- **Live Application:** [ThinkBreak Live Demo](https://think-break.vercel.app)
- **GitHub Repository:** [ThinkBreak Source Code](https://github.com/codewithsami1234/ThinkBreak)
- **Video Demonstration:** [Watch on YouTube](https://youtu.be/zvSgwST0BXE)

---

### ThinkBreak

**Break Misconceptions. Build Real Understanding.**

*Don't just memorize mathematics. Understand why.*

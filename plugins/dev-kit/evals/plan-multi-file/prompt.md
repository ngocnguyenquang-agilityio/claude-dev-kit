---
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill, Write]
tags: [writes, llm-judge]
---

Before writing any code, plan this for a React + TypeScript app: add a dark mode toggle to the settings page. It needs a theme context, the toggle component, CSS variables for both themes, and the choice saved across reloads. Save the choice in localStorage. Before any choice is made, the app follows the system setting (prefers-color-scheme). For any other small choice, use the recommended default without asking.

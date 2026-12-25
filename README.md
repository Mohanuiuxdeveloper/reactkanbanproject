# FlowBoard — React Kanban & Workflow Analytics

A portfolio project demonstrating task management, workflow design and business analysis. Built with React 18, Tailwind CSS and browser storage.

## Run locally
```bash
git clone https://github.com/Mohanuiuxdeveloper/reactkanbanproject.git
cd reactkanbanproject
npm install
npm start
```
Use `npm run build` for a production build.

## Features
- Create, edit, delete and move tasks through To Do, In Progress and Done.
- Search titles and descriptions, filter by priority and switch themes.
- Dashboard with total tasks, work in progress, completed tasks, high-priority open work and completion rate.
- Export visible tasks to CSV; formula-like inputs are escaped.
- Local storage for task persistence. Single-user demo, no server authentication.

## Business Analysis — illustrative case study
**Problem:** A small support team needs an efficient view of incoming and outstanding requests. This is a fictional portfolio scenario, not client work.

**Objective:** Make work easy to inspect, prioritize and report without manually counting records.

| Requirement | Acceptance criteria |
| --- | --- |
| FR-01: Create task | Title, description and priority appear in the selected status. |
| FR-02: Manage workflow | Moving a card changes status without duplication. |
| FR-03: Prioritize | Search and priority filters narrow visible tasks. |
| FR-04: Measure progress | Completion rate equals completed / total, or 0% when empty. |
| FR-05: Export | CSV includes only visible tasks, escaping formula-like inputs. |
| FR-06: Persist | Refreshing retains data on the same browser. |

### Process flow
```mermaid
flowchart LR
 A[Create request] --> B[To Do]
 B --> C[In Progress]
 C --> D[Done]
 D --> E[Review metrics]
```

### UAT checklist
- Add a high-priority task and check total and open-high metrics.
- Move it to Done and verify completion increases.
- Search a term found only in the description.
- Filter to High and export only matching tasks.
- Reload and confirm saved tasks remain.
- Check an empty board shows 0% completion.

## Scope and next steps
No real customer data, backend, role-based access or measured business impact is claimed. Future improvements: assignees, due dates, keyboard-based task moves and multi-user sync.

Portfolio by Mohan Midathana — Business Analysis, UI/UX & Frontend Development.

# HRMS App Design and Implementation Notes

## Purpose
This app is a browser-based HRMS evaluation MVP aligned to a  checklist. It is implemented as a single-page app with local persistence and role-based behavior simulation.

## Tech Stack
- Frontend: Vanilla HTML/CSS/JavaScript
- Runtime: Static browser app (no backend)
- Persistence: `localStorage` (`hrms-phase2-v1`)

## High-Level Architecture
- `index.html`: tabbed shell and panel containers
- `styles.css`: responsive layout, cards, tables, forms, badges
- `app.js`: all state, rendering, workflows, validation, and exports

The app uses a single in-memory `state` object loaded from `localStorage`. Each panel is rendered by a dedicated function and re-rendered after state updates.

## Modules
1. Dashboard
- Scoped metrics by active user role
- Includes employee counts, KPI progress, review backlog, template assignment

2. Org & Employees
- Employee list with search and company/department filters
- Add employee (Admin/HR only)
- Edit employee (Admin/HR only)
- Delete employee (Admin/HR only)
- Manager and department validation by company

3. KPI Goals
- Create/delete goals (scoped by role)
- Weight/progress validation
- Progress snapshot history and evidence links

4. Reviews
- Workflow states: `Draft -> Self Submitted -> Manager Review -> HR Calibrated -> Approved`
- Role-gated actions by state
- Comment logging

5. Templates & Routing
- Multiple templates
- Route rules (company + department + priority)
- Employee template assignment preview

6. Reports & Export
- Headcount by company/department
- Summary metrics
- Exports: JSON, employees CSV, reviews CSV

7. Evaluation Scorecard
- Full checklist mapping (`1.1` to `10.5`)
- Per-item status/score/finding editing (Admin/HR)
- Area-level weighted scoring and contribution breakdown

## Role Model (Simulated RBAC)
- `Admin`: full access
- `HR`: manage employees/goals/templates, review calibration/approval, checklist edits
- `Manager`: self + direct reports scope, manager-stage review actions
- `Employee`: self scope, self-stage review actions
- `Auditor`: read-only operational visibility

## Key Data Structures
- Org: `legalEntities`, `companies`, `departments`
- Identity: `users`, `employees`
- Performance: `goals`, `reviews`
- Templates: `templates`, `routeRules`
- Evaluation: `checklist` (detailed item records)
- Session: active user/tab + transient UI state

## Critical Business Rules Implemented
- Employee manager must be in the same company and cannot be self
- Employee department must belong to selected company
- Manager dropdown is filtered by selected company
- Deleting an employee clears subordinate manager references
- Checklist weighted score is computed by area-average * area-weight

## Checklist Scoring Model
- Area weights are defined in `CHECKLIST_AREA_WEIGHTS`
- Item scores are averaged per area
- Weighted total is sum of area contributions, displayed as `/ 5.00`

## Known Constraints
- No backend/API server; data is local to browser storage
- No automated tests currently
- Browser runtime validation required for full UX checks

## Local Run (Mac)
From project directory:

```bash
cd .../myHRMS
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Extension Guidance
If adding features, prefer:
- Keeping role checks close to action handlers
- Adding validation before mutating `state`
- Updating both panel rendering and export payloads when fields change
- Preserving checklist item schema (`code`, `area`, `requirement`, `whereToLook`, `finding`, `passFail`, `score`)

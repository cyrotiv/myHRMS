# HRMS Evaluation MVP (Phase 2)

This app is a browser-based MVP aligned to the SuccessFactors evaluation checklist.

## Implemented in Phase 1
- Role simulation (Admin, HR, Manager, Employee, Auditor)
- Org and employee directory with company/department filtering
- KPI goals with weightage, progress snapshots, and evidence links
- Performance review workflow states:
  - Draft -> Self Submitted -> Manager Review -> HR Calibrated -> Approved
- Evaluation scorecard with weighted scoring and editable findings
- Local persistence using `localStorage`

## Added in Phase 2
- Performance template register (multiple templates)
- Route rules assigning templates by company + department
- Template assignment preview per employee
- Full SuccessFactors checklist mapping in app (`1.1` to `10.5`)
- Weighted score calculation by area averages (per configured area weights)
- Reports dashboard (headcount by company/department + summary metrics)
- Export actions:
  - JSON operational snapshot
  - Employees CSV
  - Reviews CSV

## Files
- `index.html`: tabbed interface and module containers
- `styles.css`: responsive styles for dashboard and admin tables
- `app.js`: data model, role rules, workflow, template routing, reports, exports

## Run
Because this is a static app, open `index.html` directly in a browser, or run a local static server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

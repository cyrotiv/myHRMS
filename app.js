const STORAGE_KEY = "hrms-phase2-v1";
const CHECKLIST_AREA_WEIGHTS = {
  "KPI & Performance Appraisal Recording": 25,
  "Organisational Structure (~500 Headcount)": 0,
  "Customisable Templates": 20,
  "Search & Staff Record Retrieval": 10,
  "API & Data Integration": 10,
  "Workable (ATS) Integration": 10,
  "Workday (HCM) Integration": 10,
  "Scope: KPI-Only vs Full HCM": 0,
  "Usability & User Friendliness": 10,
  "Implementation Feasibility (by End of 2026)": 5
};

const seedState = createSeedState();
const state = loadState();

const tabsEl = document.getElementById("tabs");
const activeUserSelect = document.getElementById("activeUserSelect");
const activeRolePill = document.getElementById("activeRolePill");

tabsEl.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-tab]");
  if (!button) {
    return;
  }

  const tabId = button.dataset.tab;
  setActiveTab(tabId);
});

activeUserSelect.addEventListener("change", (event) => {
  state.session.activeUserId = event.target.value;
  saveState();
  render();
});

function createSeedState() {
  const legalEntity = { id: uid(), name: "Acme Group Holdings" };
  const companyTech = { id: uid(), legalEntityId: legalEntity.id, name: "Acme Technologies" };
  const companyConsult = { id: uid(), legalEntityId: legalEntity.id, name: "Acme Consulting" };

  const deptEng = { id: uid(), companyId: companyTech.id, name: "Engineering" };
  const deptHr = { id: uid(), companyId: companyTech.id, name: "Human Resources" };
  const deptOps = { id: uid(), companyId: companyConsult.id, name: "Operations" };

  const empHr = {
    id: uid(),
    name: "Maya Tan",
    email: "maya.tan@acme.com",
    title: "HR Director",
    companyId: companyTech.id,
    departmentId: deptHr.id,
    managerId: null,
    status: "Active"
  };

  const empMgr = {
    id: uid(),
    name: "Ethan Lim",
    email: "ethan.lim@acme.com",
    title: "Engineering Manager",
    companyId: companyTech.id,
    departmentId: deptEng.id,
    managerId: empHr.id,
    status: "Active"
  };

  const empStaff = {
    id: uid(),
    name: "Ava Wong",
    email: "ava.wong@acme.com",
    title: "Software Engineer",
    companyId: companyTech.id,
    departmentId: deptEng.id,
    managerId: empMgr.id,
    status: "Active"
  };

  const users = [
    { id: uid(), name: "Alex Admin", role: "Admin", employeeId: null },
    { id: uid(), name: "Maya Tan", role: "HR", employeeId: empHr.id },
    { id: uid(), name: "Ethan Lim", role: "Manager", employeeId: empMgr.id },
    { id: uid(), name: "Ava Wong", role: "Employee", employeeId: empStaff.id },
    { id: uid(), name: "Owen Audit", role: "Auditor", employeeId: null }
  ];

  const goals = [
    {
      id: uid(),
      employeeId: empStaff.id,
      title: "Improve release predictability",
      category: "Technical",
      weight: 40,
      target: "95% sprint commitments delivered",
      progress: 68,
      createdByUserId: users[2].id,
      updates: [{ date: "2026-02-01", progress: 50, note: "Introduced automated regression suite." }],
      evidence: [{ label: "Sprint Dashboard", url: "https://example.com/dashboard" }]
    }
  ];

  const reviews = [
    {
      id: uid(),
      employeeId: empStaff.id,
      cycle: "2026 H1",
      status: "Self Submitted",
      selfRating: 4,
      managerRating: null,
      hrRating: null,
      comments: [{ by: "Ava Wong", date: "2026-02-20", text: "Delivered core platform milestones." }]
    }
  ];

  const templates = [
    {
      id: uid(),
      name: "Tech Engineering Review",
      companyId: companyTech.id,
      departmentId: deptEng.id,
      ratingScale: "1-5",
      kpiCategories: "Technical 50 / Leadership 30 / Behavioral 20",
      routeMap: "Employee -> Manager -> HR -> Final Approver",
      active: true
    },
    {
      id: uid(),
      name: "Consulting Operations Review",
      companyId: companyConsult.id,
      departmentId: deptOps.id,
      ratingScale: "Meets/Exceeds",
      kpiCategories: "Delivery 60 / Client Collaboration 40",
      routeMap: "Employee -> Manager -> HR",
      active: true
    }
  ];

  const routeRules = [
    {
      id: uid(),
      name: "Rule: Tech + Engineering",
      companyId: companyTech.id,
      departmentId: deptEng.id,
      templateId: templates[0].id,
      priority: 1,
      active: true
    },
    {
      id: uid(),
      name: "Rule: Consulting + Operations",
      companyId: companyConsult.id,
      departmentId: deptOps.id,
      templateId: templates[1].id,
      priority: 1,
      active: true
    }
  ];

  const checklist = buildChecklistSeed();

  return {
    session: { activeTab: "dashboard", activeUserId: users[0].id },
    org: {
      legalEntities: [legalEntity],
      companies: [companyTech, companyConsult],
      departments: [deptEng, deptHr, deptOps]
    },
    users,
    employees: [empHr, empMgr, empStaff],
    goals,
    reviews,
    templates,
    routeRules,
    checklist
  };
}

function buildChecklistSeed() {
  const p = "Pending validation in trial.";
  const rows = [
    ["1.1", "KPI & Performance Appraisal Recording", "Can HR create KPI goals for staff?", "Goals", "Only manager access observed; manager can set goals and cascade.", "Pass", 4],
    ["1.2", "KPI & Performance Appraisal Recording", "Can line managers create/edit KPIs for direct reports?", "Manager role > Goals", "Yes.", "Pass", 5],
    ["1.3", "KPI & Performance Appraisal Recording", "Can employees self-rate against KPIs?", "Performance > Employee Self-Service", "Yes.", "Pass", 5],
    ["1.4", "KPI & Performance Appraisal Recording", "Is there a performance appraisal workflow (draft > review > approve)?", "Performance > Performance Reviews", "Yes.", "Pass", 5],
    ["1.5", "KPI & Performance Appraisal Recording", "Can you set KPI weightings?", "Performance template", "Weightage set between goals and competencies; custom categories to confirm.", "Check", 3],
    ["1.6", "KPI & Performance Appraisal Recording", "Can you track KPI progress over time?", "Goals > Audit History", "Latest snapshot only; historical change relies on audit trail.", "Fail", 2],
    ["1.7", "KPI & Performance Appraisal Recording", "Is there a rating scale (1-5, meets/exceeds)?", "Performance", "Yes.", "Pass", 5],
    ["1.8", "KPI & Performance Appraisal Recording", "Can you attach evidence/documents to a KPI?", "Performance Form / Goal", "Review form supports documents; goal-level attachment/link behavior needs confirmation.", "Check", 3],

    ["2.1", "Organisational Structure (~500 Headcount)", "Can you create multiple legal entities/companies?", "Admin Center > Company Structure", p, "Check", 3],
    ["2.2", "Organisational Structure (~500 Headcount)", "Can you create departments within each company?", "Admin Center > Organisation Chart", p, "Check", 3],
    ["2.3", "Organisational Structure (~500 Headcount)", "Can you assign employees to company + department?", "Employee Profile > Job Information", p, "Check", 3],
    ["2.4", "Organisational Structure (~500 Headcount)", "Can managers see only their department staff?", "Role-Based Permissions", p, "Check", 3],
    ["2.5", "Organisational Structure (~500 Headcount)", "Does the org chart display correctly?", "Company > Org Chart", p, "Check", 3],
    ["2.6", "Organisational Structure (~500 Headcount)", "Can you filter/view by company?", "Reports / People Profile Search", p, "Check", 3],

    ["3.1", "Customisable Templates", "Can you create more than one performance review template?", "Admin Center > Manage Templates", p, "Check", 3],
    ["3.2", "Customisable Templates", "Can different templates be assigned to different companies?", "Template routing rules / assignment", p, "Check", 3],
    ["3.3", "Customisable Templates", "Can different templates be assigned to different departments?", "Template routing rules / assignment", p, "Check", 3],
    ["3.4", "Customisable Templates", "Can templates have different KPI categories per company?", "Edit template > sections/competencies", p, "Check", 3],
    ["3.5", "Customisable Templates", "Can templates have different rating scales per template?", "Template config > rating scale", p, "Check", 3],
    ["3.6", "Customisable Templates", "Can you duplicate a template and modify it?", "Template management actions", p, "Check", 3],
    ["3.7", "Customisable Templates", "Is there a route map feature that assigns templates by rules?", "Admin Center > Performance > Route Maps", "Expected supported; validate in tenant.", "Check", 3],

    ["4.1", "Search & Staff Record Retrieval", "Can you search employees by name?", "Global search / People Search", p, "Check", 3],
    ["4.2", "Search & Staff Record Retrieval", "Can you search by department/company?", "People Search filters", p, "Check", 3],
    ["4.3", "Search & Staff Record Retrieval", "Can you pull full performance history for one employee?", "Employee Profile > Performance tab", p, "Check", 3],
    ["4.4", "Search & Staff Record Retrieval", "Can you export individual employee records?", "Employee Profile > Export", p, "Check", 3],
    ["4.5", "Search & Staff Record Retrieval", "Can you do bulk search/export (e.g., all tech company staff)?", "Reports > Ad Hoc / Report Center", p, "Check", 3],
    ["4.6", "Search & Staff Record Retrieval", "Are there pre-built performance reports?", "Report Center > Standard Reports", p, "Check", 3],

    ["5.1", "API & Data Integration", "Is there an OData API for pulling KPI/goal data?", "API docs / Admin Center > API Center", p, "Check", 3],
    ["5.2", "API & Data Integration", "Can you pull performance review data via API?", "API endpoint list", p, "Check", 3],
    ["5.3", "API & Data Integration", "Is there a real-time or scheduled data export?", "Integration Center", p, "Check", 3],
    ["5.4", "API & Data Integration", "Is Integration Center module available?", "Admin Center > Integration Center", p, "Check", 3],
    ["5.5", "API & Data Integration", "What authentication does the API use?", "API settings", p, "Check", 3],

    ["6.1", "Workable (ATS) Integration", "Is there a native/pre-built Workable integration?", "Integration Center > Marketplace", p, "Check", 3],
    ["6.2", "Workable (ATS) Integration", "Can candidate data flow from Workable into SF?", "Integration mappings", p, "Check", 3],
    ["6.3", "Workable (ATS) Integration", "If no native integration, can middleware connect them?", "API compatibility review", p, "Check", 3],
    ["6.4", "Workable (ATS) Integration", "Does Workable have an SAP SuccessFactors connector?", "Workable-side verification", p, "Check", 3],

    ["7.1", "Workday (HCM) Integration", "Is there a native Workday connector?", "Integration Center", p, "Check", 3],
    ["7.2", "Workday (HCM) Integration", "Can employee master data sync from Workday?", "Inbound integrations", p, "Check", 3],
    ["7.3", "Workday (HCM) Integration", "Can org structure sync from Workday?", "Integration mappings", p, "Check", 3],
    ["7.4", "Workday (HCM) Integration", "Is SAP Integration Suite / BTP available?", "Admin Center", p, "Check", 3],
    ["7.5", "Workday (HCM) Integration", "What is expected overlap and boundary between systems?", "Module boundary definition", "Requires clear system-of-record decision.", "Check", 3],

    ["8.1", "Scope: KPI-Only vs Full HCM", "Which modules are included in the trial?", "Admin Center > Module overview", p, "Check", 3],
    ["8.2", "Scope: KPI-Only vs Full HCM", "Is Employee Central available?", "Admin Center > Employee Central", p, "Check", 3],
    ["8.3", "Scope: KPI-Only vs Full HCM", "Is Recruiting available?", "Module list", p, "Check", 3],
    ["8.4", "Scope: KPI-Only vs Full HCM", "Is Learning available?", "Module list", p, "Check", 3],
    ["8.5", "Scope: KPI-Only vs Full HCM", "Is Compensation available?", "Module list", p, "Check", 3],
    ["8.6", "Scope: KPI-Only vs Full HCM", "Can you license only Performance & Goals?", "SAP sales query", p, "Check", 3],
    ["8.7", "Scope: KPI-Only vs Full HCM", "What is the per-user pricing model?", "SAP sales / trial info", p, "Check", 3],

    ["9.1", "Usability & User Friendliness", "Is the UI modern and intuitive?", "General navigation", p, "Check", 3],
    ["9.2", "Usability & User Friendliness", "How many clicks to create a KPI goal?", "Measured click path", p, "Check", 3],
    ["9.3", "Usability & User Friendliness", "How many clicks for manager to complete review?", "Measured workflow", p, "Check", 3],
    ["9.4", "Usability & User Friendliness", "Is there a mobile app or responsive UI?", "Mobile/browser resize", p, "Check", 3],
    ["9.5", "Usability & User Friendliness", "Is there contextual help/tooltips?", "In-context hover/help", p, "Check", 3],
    ["9.6", "Usability & User Friendliness", "Can you customise home page/dashboard?", "Home page settings", p, "Check", 3],
    ["9.7", "Usability & User Friendliness", "How intuitive is admin configuration?", "Admin Center usability", p, "Check", 3],

    ["10.1", "Implementation Feasibility (by End of 2026)", "Typical implementation timeline for Perf & Goals?", "Implementation planning", "Typical benchmark 3-6 months.", "Check", 3],
    ["10.2", "Implementation Feasibility (by End of 2026)", "Is self-implementation feasible or partner required?", "Complexity assessment", p, "Check", 3],
    ["10.3", "Implementation Feasibility (by End of 2026)", "What onboarding/training is included?", "SAP Learning Hub / trial resources", p, "Check", 3],
    ["10.4", "Implementation Feasibility (by End of 2026)", "Are SAP partners available in your region?", "SAP partner directory", p, "Check", 3],
    ["10.5", "Implementation Feasibility (by End of 2026)", "Data migration path from current system?", "Data format and migration design", p, "Check", 3]
  ];

  return rows.map(([code, area, requirement, whereToLook, finding, passFail, score]) => ({
    id: uid(),
    code,
    area,
    areaWeight: CHECKLIST_AREA_WEIGHTS[area] || 0,
    requirement,
    whereToLook,
    finding,
    passFail,
    score
  }));
}

function render() {
  renderSession();
  renderDashboard();
  renderOrgPanel();
  renderGoalsPanel();
  renderReviewsPanel();
  renderTemplatesPanel();
  renderReportsPanel();
  renderChecklistPanel();
  setActiveTab(state.session.activeTab);
}

function renderSession() {
  activeUserSelect.innerHTML = "";
  state.users.forEach((user) => {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = `${user.name} (${user.role})`;
    option.selected = user.id === state.session.activeUserId;
    activeUserSelect.appendChild(option);
  });

  const activeUser = getActiveUser();
  activeRolePill.textContent = `Role: ${activeUser.role}`;
}

function renderDashboard() {
  const activeUser = getActiveUser();
  const visibleEmployees = scopedEmployees(activeUser);
  const employeeIds = new Set(visibleEmployees.map((employee) => employee.id));
  const visibleGoals = state.goals.filter((goal) => employeeIds.has(goal.employeeId));
  const visibleReviews = state.reviews.filter((review) => employeeIds.has(review.employeeId));

  const avgGoalProgress = visibleGoals.length
    ? Math.round(visibleGoals.reduce((sum, goal) => sum + Number(goal.progress || 0), 0) / visibleGoals.length)
    : 0;

  const pendingReviews = visibleReviews.filter((review) => review.status !== "Approved").length;
  const assignedTemplates = visibleEmployees.filter((employee) => Boolean(resolveTemplateForEmployee(employee))).length;

  panel("dashboard").innerHTML = `
    <div class="card">
      <h2>Operational Summary</h2>
      <div class="grid grid-4">
        <article class="stat">
          <p class="value">${visibleEmployees.length}</p>
          <p class="label">Visible Employees</p>
        </article>
        <article class="stat">
          <p class="value">${new Set(visibleEmployees.map((e) => e.departmentId)).size}</p>
          <p class="label">Departments in Scope</p>
        </article>
        <article class="stat">
          <p class="value">${avgGoalProgress}%</p>
          <p class="label">Average KPI Progress</p>
        </article>
        <article class="stat">
          <p class="value">${pendingReviews}</p>
          <p class="label">Reviews Pending</p>
        </article>
        <article class="stat">
          <p class="value">${assignedTemplates}</p>
          <p class="label">Template Assigned</p>
        </article>
      </div>
      <p class="small">Scope is filtered by role-based visibility for the active user.</p>
    </div>

    <div class="card">
      <h3>Role Permissions Snapshot</h3>
      <div class="notice">
        ${permissionSummary(activeUser.role)}
      </div>
    </div>
  `;
}

function renderOrgPanel() {
  const activeUser = getActiveUser();
  const canManage = canManageEmployees(activeUser);

  const searchValue = getTransient("empSearch", "").toLowerCase();
  const companyFilter = getTransient("companyFilter", "all");
  const deptFilter = getTransient("deptFilter", "all");
  const addCompanyId = getTransient("addEmployeeCompany", "");
  const editingEmployeeId = getTransient("editingEmployeeId", "");
  const editingEmployee = state.employees.find((employee) => employee.id === editingEmployeeId) || null;
  const editCompanyId = getTransient("editEmployeeCompany", editingEmployee ? editingEmployee.companyId : "");

  const companiesOptions = optionList(state.org.companies, "All Companies", companyFilter);
  const deptOptions = optionList(state.org.departments, "All Departments", deptFilter);
  const addDeptOptions = optionList(
    departmentsForCompany(addCompanyId),
    "Select department",
    "",
    true
  );
  const addManagerOptions = optionList(
    managersForCompany(addCompanyId),
    "No manager",
    "",
    true
  );

  let editCard = "";
  if (editingEmployee) {
    const editManagers = managersForCompany(editCompanyId, editingEmployee.id);
    const editDepartments = departmentsForCompany(editCompanyId);
    editCard = `
      <div class="card">
        <h3>Edit Employee</h3>
        ${canManage ? "" : `<div class=\"notice\">Read-only for current role.</div>`}
        <form id="editEmployeeForm" class="form-grid">
          <input type="hidden" name="id" value="${editingEmployee.id}" />
          <label>Full Name<input name="name" value="${escapeAttr(editingEmployee.name)}" required ${canManage ? "" : "disabled"} /></label>
          <label>Email<input type="email" name="email" value="${escapeAttr(editingEmployee.email)}" required ${canManage ? "" : "disabled"} /></label>
          <label>Title<input name="title" value="${escapeAttr(editingEmployee.title)}" required ${canManage ? "" : "disabled"} /></label>
          <label>Company
            <select id="editCompanySelect" name="companyId" required ${canManage ? "" : "disabled"}>
              ${optionList(state.org.companies, "Select company", editCompanyId, true)}
            </select>
          </label>
          <label>Department
            <select name="departmentId" required ${canManage ? "" : "disabled"}>
              ${optionList(editDepartments, "Select department", editingEmployee.departmentId, true)}
            </select>
          </label>
          <label>Manager
            <select name="managerId" ${canManage ? "" : "disabled"}>
              ${optionList(editManagers, "No manager", editingEmployee.managerId || "", true)}
            </select>
          </label>
          <label>Status
            <select name="status" ${canManage ? "" : "disabled"}>
              <option value="Active" ${editingEmployee.status === "Active" ? "selected" : ""}>Active</option>
              <option value="On Leave" ${editingEmployee.status === "On Leave" ? "selected" : ""}>On Leave</option>
              <option value="Inactive" ${editingEmployee.status === "Inactive" ? "selected" : ""}>Inactive</option>
            </select>
          </label>
          <div class="actions">
            <button type="submit" ${canManage ? "" : "disabled"}>Save Changes</button>
            <button type="button" class="warn" data-action="cancel-edit">Cancel</button>
          </div>
        </form>
      </div>
    `;
  }

  const rows = scopedEmployees(activeUser)
    .filter((employee) => {
      const matchesSearch = employee.name.toLowerCase().includes(searchValue) || employee.email.toLowerCase().includes(searchValue);
      const matchesCompany = companyFilter === "all" || employee.companyId === companyFilter;
      const matchesDept = deptFilter === "all" || employee.departmentId === deptFilter;
      return matchesSearch && matchesCompany && matchesDept;
    })
    .map((employee) => {
      const manager = state.employees.find((item) => item.id === employee.managerId);
      const assignedTemplate = resolveTemplateForEmployee(employee);
      return `
        <tr>
          <td>${employee.name}</td>
          <td>${employee.email}</td>
          <td>${employee.title}</td>
          <td>${nameById(state.org.companies, employee.companyId)}</td>
          <td>${nameById(state.org.departments, employee.departmentId)}</td>
          <td>${assignedTemplate ? assignedTemplate.name : "-"}</td>
          <td>${manager ? manager.name : "-"}</td>
          <td>${employee.status}</td>
          <td class="actions">
            ${
              canManage
                ? `
              <button class="warn" data-action="edit-employee" data-id="${employee.id}">Edit</button>
              <button class="ghost" data-action="delete-employee" data-id="${employee.id}">Delete</button>
            `
                : "-"
            }
          </td>
        </tr>
      `;
    })
    .join("");

  panel("org").innerHTML = `
    <div class="card">
      <h2>Organization and Employee Directory</h2>
      <div class="notice">
        Legal Entities: ${state.org.legalEntities.length} | Companies: ${state.org.companies.length} | Departments: ${state.org.departments.length}
      </div>
      <div class="form-grid">
        <label>
          Search Name/Email
          <input id="empSearch" value="${escapeAttr(getTransient("empSearch", ""))}" placeholder="e.g. Ava" />
        </label>
        <label>
          Company
          <select id="companyFilter">${companiesOptions}</select>
        </label>
        <label>
          Department
          <select id="deptFilter">${deptOptions}</select>
        </label>
      </div>
    </div>

    <div class="card">
      <h3>Add Employee</h3>
      ${canManage ? "" : `<div class=\"notice\">Only HR/Admin can add employees.</div>`}
      <form id="addEmployeeForm" class="form-grid">
        <label>Full Name<input name="name" required ${canManage ? "" : "disabled"} /></label>
        <label>Email<input type="email" name="email" required ${canManage ? "" : "disabled"} /></label>
        <label>Title<input name="title" required ${canManage ? "" : "disabled"} /></label>
        <label>Company
          <select id="addCompanySelect" name="companyId" required ${canManage ? "" : "disabled"}>${optionList(state.org.companies, "Select company", addCompanyId, true)}</select>
        </label>
        <label>Department
          <select name="departmentId" required ${canManage ? "" : "disabled"}>${addDeptOptions}</select>
        </label>
        <label>Manager
          <select name="managerId" ${canManage ? "" : "disabled"}>${addManagerOptions}</select>
        </label>
        <label>Status
          <select name="status" ${canManage ? "" : "disabled"}>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Inactive">Inactive</option>
          </select>
        </label>
        <button type="submit" ${canManage ? "" : "disabled"}>Create Employee</button>
      </form>
    </div>

    ${editCard}

    <div class="card">
      <h3>Employee List</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Title</th>
              <th>Company</th>
              <th>Department</th>
              <th>Template</th>
              <th>Manager</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="9">No employees matched.</td></tr>`}</tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("empSearch").addEventListener("input", (event) => {
    setTransient("empSearch", event.target.value);
    renderOrgPanel();
  });

  document.getElementById("companyFilter").addEventListener("change", (event) => {
    setTransient("companyFilter", event.target.value);
    renderOrgPanel();
  });

  document.getElementById("deptFilter").addEventListener("change", (event) => {
    setTransient("deptFilter", event.target.value);
    renderOrgPanel();
  });

  const addCompanySelect = document.getElementById("addCompanySelect");
  if (addCompanySelect) {
    addCompanySelect.addEventListener("change", (event) => {
      setTransient("addEmployeeCompany", event.target.value);
      renderOrgPanel();
    });
  }

  document.getElementById("addEmployeeForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!canManage) {
      return;
    }

    const form = new FormData(event.target);
    const employee = {
      id: uid(),
      name: form.get("name").trim(),
      email: form.get("email").trim(),
      title: form.get("title").trim(),
      companyId: form.get("companyId"),
      departmentId: form.get("departmentId"),
      managerId: form.get("managerId") || null,
      status: form.get("status")
    };

    if (!isDepartmentInCompany(employee.departmentId, employee.companyId)) {
      alert("Department must belong to the selected company.");
      return;
    }
    if (!isValidManagerAssignment(employee.managerId, employee.companyId, employee.id)) {
      alert("Manager must be in the same company and cannot be the employee.");
      return;
    }

    state.employees.unshift(employee);
    event.target.reset();
    setTransient("addEmployeeCompany", "");
    saveState();
    render();
  });

  const editCompanySelect = document.getElementById("editCompanySelect");
  if (editCompanySelect) {
    editCompanySelect.addEventListener("change", (event) => {
      setTransient("editEmployeeCompany", event.target.value);
      renderOrgPanel();
    });
  }

  const editEmployeeForm = document.getElementById("editEmployeeForm");
  if (editEmployeeForm) {
    editEmployeeForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!canManage) {
        return;
      }

      const form = new FormData(event.target);
      const id = form.get("id");
      const employee = state.employees.find((item) => item.id === id);
      if (!employee) {
        return;
      }

      const updated = {
        name: form.get("name").trim(),
        email: form.get("email").trim(),
        title: form.get("title").trim(),
        companyId: form.get("companyId"),
        departmentId: form.get("departmentId"),
        managerId: form.get("managerId") || null,
        status: form.get("status")
      };

      if (!isDepartmentInCompany(updated.departmentId, updated.companyId)) {
        alert("Department must belong to the selected company.");
        return;
      }
      if (!isValidManagerAssignment(updated.managerId, updated.companyId, id)) {
        alert("Manager must be in the same company and cannot be the employee.");
        return;
      }

      Object.assign(employee, updated);
      setTransient("editingEmployeeId", "");
      setTransient("editEmployeeCompany", "");
      saveState();
      render();
    });
  }

  panel("org").querySelectorAll("button[data-action='cancel-edit']").forEach((button) => {
    button.addEventListener("click", () => {
      setTransient("editingEmployeeId", "");
      setTransient("editEmployeeCompany", "");
      renderOrgPanel();
    });
  });

  panel("org").querySelectorAll("button[data-action='edit-employee']").forEach((button) => {
    button.addEventListener("click", () => {
      const employee = state.employees.find((item) => item.id === button.dataset.id);
      if (!employee) {
        return;
      }
      setTransient("editingEmployeeId", employee.id);
      setTransient("editEmployeeCompany", employee.companyId);
      renderOrgPanel();
    });
  });

  panel("org").querySelectorAll("button[data-action='delete-employee']").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;
      state.employees = state.employees.map((employee) =>
        employee.managerId === id ? { ...employee, managerId: null } : employee
      );
      state.employees = state.employees.filter((employee) => employee.id !== id);
      state.goals = state.goals.filter((goal) => goal.employeeId !== id);
      state.reviews = state.reviews.filter((review) => review.employeeId !== id);
      saveState();
      render();
    });
  });
}

function renderGoalsPanel() {
  const activeUser = getActiveUser();
  const scoped = scopedEmployees(activeUser);
  const scopedIds = new Set(scoped.map((employee) => employee.id));
  const canCreate = canManageGoals(activeUser);

  const rows = state.goals
    .filter((goal) => scopedIds.has(goal.employeeId))
    .map((goal) => {
      const employee = state.employees.find((item) => item.id === goal.employeeId);
      const updates = goal.updates.length;
      const evidenceCount = goal.evidence.length;
      return `
        <tr>
          <td>${employee ? employee.name : "Unknown"}</td>
          <td>${goal.title}</td>
          <td>${goal.category}</td>
          <td>${goal.weight}%</td>
          <td>${goal.progress}%</td>
          <td>${updates}</td>
          <td>${evidenceCount}</td>
          <td class="actions">
            <button class="warn" data-action="goal-update" data-id="${goal.id}">Add Snapshot</button>
            ${canDeleteGoal(activeUser, goal) ? `<button class="ghost" data-action="goal-delete" data-id="${goal.id}">Delete</button>` : ""}
          </td>
        </tr>
      `;
    })
    .join("");

  const employeeOptions = scoped
    .map((employee) => `<option value="${employee.id}">${employee.name}</option>`)
    .join("");

  panel("goals").innerHTML = `
    <div class="card">
      <h2>KPI Goals & Progress Snapshots</h2>
      <div class="notice">
        This module tracks weighted goals, progress over time, and evidence links for auditability.
      </div>
    </div>

    <div class="card">
      <h3>Create KPI Goal</h3>
      ${canCreate ? "" : `<div class=\"notice\">Only Admin/HR/Manager can create goals for scoped employees.</div>`}
      <form id="goalForm" class="form-grid">
        <label>Employee<select name="employeeId" required ${canCreate ? "" : "disabled"}>${employeeOptions}</select></label>
        <label>Goal Title<input name="title" required ${canCreate ? "" : "disabled"} /></label>
        <label>Category
          <select name="category" ${canCreate ? "" : "disabled"}>
            <option value="Technical">Technical</option>
            <option value="Leadership">Leadership</option>
            <option value="Behavioral">Behavioral</option>
          </select>
        </label>
        <label>Weight (%)<input type="number" name="weight" min="1" max="100" required ${canCreate ? "" : "disabled"} /></label>
        <label>Initial Progress (%)<input type="number" name="progress" min="0" max="100" required ${canCreate ? "" : "disabled"} /></label>
        <label>Target<input name="target" required ${canCreate ? "" : "disabled"} /></label>
        <label>Evidence URL<input type="url" name="evidenceUrl" placeholder="https://..." ${canCreate ? "" : "disabled"} /></label>
        <button type="submit" ${canCreate ? "" : "disabled"}>Create Goal</button>
      </form>
    </div>

    <div class="card">
      <h3>Goal Register</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Goal</th>
              <th>Category</th>
              <th>Weight</th>
              <th>Progress</th>
              <th>Snapshots</th>
              <th>Evidence</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="8">No KPI goals in current scope.</td></tr>`}</tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("goalForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!canCreate) {
      return;
    }

    const form = new FormData(event.target);
    const weight = Number(form.get("weight"));
    const progress = Number(form.get("progress"));

    if (weight <= 0 || weight > 100 || progress < 0 || progress > 100) {
      alert("Weight must be 1-100 and progress must be 0-100.");
      return;
    }

    const evidenceUrl = form.get("evidenceUrl").trim();

    state.goals.unshift({
      id: uid(),
      employeeId: form.get("employeeId"),
      title: form.get("title").trim(),
      category: form.get("category"),
      weight,
      target: form.get("target").trim(),
      progress,
      createdByUserId: activeUser.id,
      updates: [{ date: isoToday(), progress, note: "Goal created." }],
      evidence: evidenceUrl ? [{ label: "Reference", url: evidenceUrl }] : []
    });

    event.target.reset();
    saveState();
    render();
  });

  panel("goals").querySelectorAll("button[data-action='goal-update']").forEach((button) => {
    button.addEventListener("click", () => {
      const goal = state.goals.find((item) => item.id === button.dataset.id);
      if (!goal) {
        return;
      }

      const raw = window.prompt("Enter latest progress percentage (0-100):", String(goal.progress));
      if (raw === null) {
        return;
      }

      const progress = Number(raw);
      if (Number.isNaN(progress) || progress < 0 || progress > 100) {
        alert("Invalid progress value.");
        return;
      }

      const note = window.prompt("Add a short progress note:", "Progress update") || "Progress update";
      goal.progress = progress;
      goal.updates.unshift({ date: isoToday(), progress, note: note.trim() });
      saveState();
      render();
    });
  });

  panel("goals").querySelectorAll("button[data-action='goal-delete']").forEach((button) => {
    button.addEventListener("click", () => {
      state.goals = state.goals.filter((goal) => goal.id !== button.dataset.id);
      saveState();
      render();
    });
  });
}

function renderReviewsPanel() {
  const activeUser = getActiveUser();
  const scoped = scopedEmployees(activeUser);
  const scopedIds = new Set(scoped.map((employee) => employee.id));
  const canCreateReview = [ "Admin", "HR", "Manager" ].includes(activeUser.role);

  const rows = state.reviews
    .filter((review) => scopedIds.has(review.employeeId))
    .map((review) => {
      const employee = state.employees.find((item) => item.id === review.employeeId);
      const actionButtons = reviewActions(activeUser, review)
        .map((action) => `<button data-action="review-status" data-next="${action.next}" data-id="${review.id}">${action.label}</button>`)
        .join("");

      return `
        <tr>
          <td>${employee ? employee.name : "Unknown"}</td>
          <td>${review.cycle}</td>
          <td><span class="badge">${review.status}</span></td>
          <td>${review.selfRating || "-"}</td>
          <td>${review.managerRating || "-"}</td>
          <td>${review.hrRating || "-"}</td>
          <td>${review.comments.length}</td>
          <td class="actions">
            ${actionButtons || "-"}
            <button class="warn" data-action="review-comment" data-id="${review.id}">Add Comment</button>
          </td>
        </tr>
      `;
    })
    .join("");

  panel("reviews").innerHTML = `
    <div class="card">
      <h2>Performance Review Workflow</h2>
      <div class="notice">
        Workflow states: Draft -> Self Submitted -> Manager Review -> HR Calibrated -> Approved
      </div>
    </div>

    <div class="card">
      <h3>Create Review Cycle Entry</h3>
      ${canCreateReview ? "" : `<div class=\"notice\">Only Admin/HR/Manager can create review cycle entries.</div>`}
      <form id="reviewForm" class="form-grid">
        <label>Employee
          <select name="employeeId" required>
            ${scoped.map((employee) => `<option value="${employee.id}">${employee.name}</option>`).join("")}
          </select>
        </label>
        <label>Cycle<input name="cycle" value="2026 H2" required /></label>
        <label>Initial Status
          <select name="status">
            <option value="Draft">Draft</option>
            <option value="Self Submitted">Self Submitted</option>
          </select>
        </label>
        <button type="submit" ${canCreateReview ? "" : "disabled"}>Create Review</button>
      </form>
    </div>

    <div class="card">
      <h3>Review Register</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Cycle</th>
              <th>Status</th>
              <th>Self</th>
              <th>Manager</th>
              <th>HR</th>
              <th>Comments</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="8">No reviews in current scope.</td></tr>`}</tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("reviewForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!canCreateReview) {
      alert("Only Admin/HR/Manager can create reviews.");
      return;
    }

    const form = new FormData(event.target);
    state.reviews.unshift({
      id: uid(),
      employeeId: form.get("employeeId"),
      cycle: form.get("cycle").trim(),
      status: form.get("status"),
      selfRating: null,
      managerRating: null,
      hrRating: null,
      comments: []
    });
    event.target.reset();
    saveState();
    render();
  });

  panel("reviews").querySelectorAll("button[data-action='review-status']").forEach((button) => {
    button.addEventListener("click", () => {
      const review = state.reviews.find((item) => item.id === button.dataset.id);
      if (!review) {
        return;
      }

      const next = button.dataset.next;
      review.status = next;

      if (next === "Self Submitted") {
        review.selfRating = review.selfRating || randomRating();
      }
      if (next === "Manager Review") {
        review.managerRating = review.managerRating || randomRating();
      }
      if (next === "HR Calibrated") {
        review.hrRating = review.hrRating || randomRating();
      }

      saveState();
      render();
    });
  });

  panel("reviews").querySelectorAll("button[data-action='review-comment']").forEach((button) => {
    button.addEventListener("click", () => {
      const review = state.reviews.find((item) => item.id === button.dataset.id);
      if (!review) {
        return;
      }

      const text = window.prompt("Comment:");
      if (!text || !text.trim()) {
        return;
      }

      review.comments.unshift({ by: activeUser.name, date: isoToday(), text: text.trim() });
      saveState();
      render();
    });
  });
}

function renderTemplatesPanel() {
  const activeUser = getActiveUser();
  const canManageTemplates = [ "Admin", "HR" ].includes(activeUser.role);

  const templateRows = state.templates
    .map((template) => `
      <tr>
        <td>${template.name}</td>
        <td>${nameById(state.org.companies, template.companyId)}</td>
        <td>${nameById(state.org.departments, template.departmentId)}</td>
        <td>${template.ratingScale}</td>
        <td>${template.routeMap}</td>
        <td>${template.active ? "Active" : "Inactive"}</td>
        <td>
          ${canManageTemplates ? `<button class="ghost" data-action="template-delete" data-id="${template.id}">Delete</button>` : "-"}
        </td>
      </tr>
    `)
    .join("");

  const ruleRows = state.routeRules
    .sort((a, b) => a.priority - b.priority)
    .map((rule) => `
      <tr>
        <td>${rule.name}</td>
        <td>${nameById(state.org.companies, rule.companyId)}</td>
        <td>${nameById(state.org.departments, rule.departmentId)}</td>
        <td>${nameById(state.templates, rule.templateId)}</td>
        <td>${rule.priority}</td>
        <td>${rule.active ? "Active" : "Inactive"}</td>
        <td>
          ${canManageTemplates ? `<button class="ghost" data-action="rule-delete" data-id="${rule.id}">Delete</button>` : "-"}
        </td>
      </tr>
    `)
    .join("");

  const assignmentRows = scopedEmployees(activeUser)
    .map((employee) => {
      const template = resolveTemplateForEmployee(employee);
      return `
        <tr>
          <td>${employee.name}</td>
          <td>${nameById(state.org.companies, employee.companyId)}</td>
          <td>${nameById(state.org.departments, employee.departmentId)}</td>
          <td>${template ? template.name : "No match"}</td>
          <td>${template ? "Route rule match" : "Fallback required"}</td>
        </tr>
      `;
    })
    .join("");

  panel("templates").innerHTML = `
    <div class="card">
      <h2>Performance Templates & Route Rules</h2>
      <div class="notice">
        Simulates checklist items 3.1-3.7: multiple templates, company/department assignment, and route-map style rules.
      </div>
    </div>

    <div class="card">
      <h3>Create Template</h3>
      ${canManageTemplates ? "" : `<div class=\"notice\">Read-only for current role.</div>`}
      <form id="templateForm" class="form-grid">
        <label>Template Name<input name="name" required ${canManageTemplates ? "" : "disabled"} /></label>
        <label>Company
          <select name="companyId" required ${canManageTemplates ? "" : "disabled"}>
            ${optionList(state.org.companies, "Select company", "", true)}
          </select>
        </label>
        <label>Department
          <select name="departmentId" required ${canManageTemplates ? "" : "disabled"}>
            ${optionList(state.org.departments, "Select department", "", true)}
          </select>
        </label>
        <label>Rating Scale
          <select name="ratingScale" ${canManageTemplates ? "" : "disabled"}>
            <option value="1-5">1-5</option>
            <option value="Meets/Exceeds">Meets/Exceeds</option>
            <option value="A-D">A-D</option>
          </select>
        </label>
        <label>KPI Categories<input name="kpiCategories" required ${canManageTemplates ? "" : "disabled"} /></label>
        <label>Route Map<input name="routeMap" required ${canManageTemplates ? "" : "disabled"} /></label>
        <button type="submit" ${canManageTemplates ? "" : "disabled"}>Create Template</button>
      </form>
    </div>

    <div class="card">
      <h3>Create Route Rule</h3>
      <form id="routeRuleForm" class="form-grid">
        <label>Rule Name<input name="name" required ${canManageTemplates ? "" : "disabled"} /></label>
        <label>Company
          <select name="companyId" required ${canManageTemplates ? "" : "disabled"}>
            ${optionList(state.org.companies, "Select company", "", true)}
          </select>
        </label>
        <label>Department
          <select name="departmentId" required ${canManageTemplates ? "" : "disabled"}>
            ${optionList(state.org.departments, "Select department", "", true)}
          </select>
        </label>
        <label>Template
          <select name="templateId" required ${canManageTemplates ? "" : "disabled"}>
            ${optionList(state.templates, "Select template", "", true)}
          </select>
        </label>
        <label>Priority
          <input type="number" name="priority" min="1" value="1" required ${canManageTemplates ? "" : "disabled"} />
        </label>
        <button type="submit" ${canManageTemplates ? "" : "disabled"}>Create Rule</button>
      </form>
    </div>

    <div class="card">
      <h3>Template Register</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Company</th>
              <th>Department</th>
              <th>Scale</th>
              <th>Route Map</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${templateRows || `<tr><td colspan="7">No templates.</td></tr>`}</tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h3>Route Rules</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Company</th>
              <th>Department</th>
              <th>Template</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${ruleRows || `<tr><td colspan="7">No route rules.</td></tr>`}</tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h3>Employee Template Assignment Preview</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Company</th>
              <th>Department</th>
              <th>Assigned Template</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>${assignmentRows || `<tr><td colspan="5">No employees in scope.</td></tr>`}</tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("templateForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!canManageTemplates) {
      return;
    }

    const form = new FormData(event.target);
    state.templates.unshift({
      id: uid(),
      name: form.get("name").trim(),
      companyId: form.get("companyId"),
      departmentId: form.get("departmentId"),
      ratingScale: form.get("ratingScale"),
      kpiCategories: form.get("kpiCategories").trim(),
      routeMap: form.get("routeMap").trim(),
      active: true
    });
    event.target.reset();
    saveState();
    render();
  });

  document.getElementById("routeRuleForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!canManageTemplates) {
      return;
    }

    const form = new FormData(event.target);
    state.routeRules.unshift({
      id: uid(),
      name: form.get("name").trim(),
      companyId: form.get("companyId"),
      departmentId: form.get("departmentId"),
      templateId: form.get("templateId"),
      priority: Number(form.get("priority")) || 1,
      active: true
    });
    event.target.reset();
    saveState();
    render();
  });

  panel("templates").querySelectorAll("button[data-action='template-delete']").forEach((button) => {
    button.addEventListener("click", () => {
      const templateId = button.dataset.id;
      state.templates = state.templates.filter((template) => template.id !== templateId);
      state.routeRules = state.routeRules.filter((rule) => rule.templateId !== templateId);
      saveState();
      render();
    });
  });

  panel("templates").querySelectorAll("button[data-action='rule-delete']").forEach((button) => {
    button.addEventListener("click", () => {
      state.routeRules = state.routeRules.filter((rule) => rule.id !== button.dataset.id);
      saveState();
      render();
    });
  });
}

function renderReportsPanel() {
  const activeUser = getActiveUser();
  const scoped = scopedEmployees(activeUser);
  const scopedIds = new Set(scoped.map((employee) => employee.id));

  const scopedGoals = state.goals.filter((goal) => scopedIds.has(goal.employeeId));
  const scopedReviews = state.reviews.filter((review) => scopedIds.has(review.employeeId));
  const byCompany = groupBy(scoped, (employee) => nameById(state.org.companies, employee.companyId));
  const byDepartment = groupBy(scoped, (employee) => nameById(state.org.departments, employee.departmentId));

  const companyRows = Object.entries(byCompany).map(([name, count]) => `<tr><td>${name}</td><td>${count}</td></tr>`).join("");
  const deptRows = Object.entries(byDepartment).map(([name, count]) => `<tr><td>${name}</td><td>${count}</td></tr>`).join("");

  const reportPayload = buildReportPayload(scoped, scopedGoals, scopedReviews);

  panel("reports").innerHTML = `
    <div class="card">
      <h2>Reports & Export</h2>
      <div class="notice">
        Provides filtered operational reporting and simple export outputs for evaluation and audit sharing.
      </div>
      <div class="actions">
        <button data-action="export-json">Export JSON</button>
        <button data-action="export-csv-employees">Export Employees CSV</button>
        <button data-action="export-csv-reviews">Export Reviews CSV</button>
      </div>
      <p class="small">Exports are scoped to current role visibility.</p>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <h3>Headcount by Company</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Company</th><th>Employees</th></tr></thead>
            <tbody>${companyRows || `<tr><td colspan="2">No data.</td></tr>`}</tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h3>Headcount by Department</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Department</th><th>Employees</th></tr></thead>
            <tbody>${deptRows || `<tr><td colspan="2">No data.</td></tr>`}</tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="card">
      <h3>Summary Metrics</h3>
      <div class="grid grid-4">
        <article class="stat"><p class="value">${scoped.length}</p><p class="label">Employees</p></article>
        <article class="stat"><p class="value">${scopedGoals.length}</p><p class="label">Goals</p></article>
        <article class="stat"><p class="value">${scopedReviews.length}</p><p class="label">Reviews</p></article>
        <article class="stat"><p class="value">${computeWeightedScore(state.checklist).toFixed(2)}</p><p class="label">Checklist Score</p></article>
      </div>
    </div>
  `;

  panel("reports").querySelector("[data-action='export-json']").addEventListener("click", () => {
    downloadFile("hrms-report.json", JSON.stringify(reportPayload, null, 2), "application/json");
  });

  panel("reports").querySelector("[data-action='export-csv-employees']").addEventListener("click", () => {
    const rows = scoped.map((employee) => ({
      name: employee.name,
      email: employee.email,
      title: employee.title,
      company: nameById(state.org.companies, employee.companyId),
      department: nameById(state.org.departments, employee.departmentId),
      status: employee.status
    }));
    downloadFile("employees.csv", toCsv(rows), "text/csv");
  });

  panel("reports").querySelector("[data-action='export-csv-reviews']").addEventListener("click", () => {
    const rows = scopedReviews.map((review) => ({
      employee: nameById(state.employees, review.employeeId),
      cycle: review.cycle,
      status: review.status,
      selfRating: review.selfRating ?? "",
      managerRating: review.managerRating ?? "",
      hrRating: review.hrRating ?? "",
      comments: review.comments.length
    }));
    downloadFile("reviews.csv", toCsv(rows), "text/csv");
  });
}

function renderChecklistPanel() {
  const canEditChecklist = [ "Admin", "HR" ].includes(getActiveUser().role);
  const areaSummary = computeAreaScores(state.checklist);
  const areaSummaryRows = areaSummary
    .map((item) => `
      <tr>
        <td>${item.area}</td>
        <td>${item.weight}%</td>
        <td>${item.avgScore.toFixed(2)}</td>
        <td>${item.weightedContribution.toFixed(2)}</td>
      </tr>
    `)
    .join("");

  const rows = [...state.checklist]
    .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }))
    .map((item) => {
      return `
        <tr>
          <td>${item.code}</td>
          <td>${item.area}</td>
          <td>${item.requirement}</td>
          <td>${item.whereToLook}</td>
          <td>
            <select data-action="check-status" data-id="${item.id}" ${canEditChecklist ? "" : "disabled"}>
              ${["Pass", "Fail", "Check"].map((status) => `<option value="${status}" ${item.passFail === status ? "selected" : ""}>${status}</option>`).join("")}
            </select>
          </td>
          <td><input type="number" min="1" max="5" data-action="check-score" data-id="${item.id}" value="${item.score}" ${canEditChecklist ? "" : "disabled"} /></td>
          <td><input data-action="check-finding" data-id="${item.id}" value="${escapeAttr(item.finding)}" ${canEditChecklist ? "" : "disabled"} /></td>
          <td><span class="badge ${statusClass(item.passFail)}">${item.passFail}</span></td>
        </tr>
      `;
    })
    .join("");

  const weightedScore = computeWeightedScore(state.checklist);

  panel("checklist").innerHTML = `
    <div class="card">
      <h2>SuccessFactors Evaluation Scorecard</h2>
      <div class="grid grid-4">
        <article class="stat">
          <p class="value">${weightedScore.toFixed(2)} / 5.00</p>
          <p class="label">Weighted Total</p>
        </article>
        <article class="stat">
          <p class="value">${state.checklist.length}</p>
          <p class="label">Checklist Items</p>
        </article>
        <article class="stat">
          <p class="value">${state.checklist.filter((i) => i.passFail === "Pass").length}</p>
          <p class="label">Pass</p>
        </article>
        <article class="stat">
          <p class="value">${state.checklist.filter((i) => i.passFail === "Check").length}</p>
          <p class="label">Check</p>
        </article>
        <article class="stat">
          <p class="value">${state.checklist.filter((i) => i.passFail === "Fail").length}</p>
          <p class="label">Fail</p>
        </article>
      </div>
    </div>

    <div class="card">
      <h3>Area Score Breakdown</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Area</th>
              <th>Weight</th>
              <th>Average Score</th>
              <th>Weighted Contribution</th>
            </tr>
          </thead>
          <tbody>${areaSummaryRows}</tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h3>Checklist Items (1.1 to 10.5)</h3>
      ${canEditChecklist ? "" : `<div class=\"notice\">Read-only for current role. Switch to Admin or HR to edit.</div>`}
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Area</th>
              <th>Requirement</th>
              <th>Where to Look</th>
              <th>State</th>
              <th>Score (1-5)</th>
              <th>Finding</th>
              <th>Badge</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;

  panel("checklist").querySelectorAll("[data-action='check-status']").forEach((input) => {
    input.addEventListener("change", () => {
      const item = state.checklist.find((entry) => entry.id === input.dataset.id);
      item.passFail = input.value;
      saveState();
      renderChecklistPanel();
    });
  });

  panel("checklist").querySelectorAll("[data-action='check-score']").forEach((input) => {
    input.addEventListener("change", () => {
      const item = state.checklist.find((entry) => entry.id === input.dataset.id);
      const value = Number(input.value);
      if (value >= 1 && value <= 5) {
        item.score = value;
        saveState();
        renderChecklistPanel();
      }
    });
  });

  panel("checklist").querySelectorAll("[data-action='check-finding']").forEach((input) => {
    input.addEventListener("change", () => {
      const item = state.checklist.find((entry) => entry.id === input.dataset.id);
      item.finding = input.value.trim();
      saveState();
    });
  });
}

function statusClass(status) {
  if (status === "Pass") {
    return "ok";
  }
  if (status === "Fail") {
    return "fail";
  }
  return "check";
}

function computeWeightedScore(items) {
  const areas = computeAreaScores(items);
  return areas.reduce((sum, area) => sum + area.weightedContribution, 0);
}

function computeAreaScores(items) {
  const buckets = {};

  items.forEach((item) => {
    if (!buckets[item.area]) {
      buckets[item.area] = {
        area: item.area,
        weight: item.areaWeight ?? CHECKLIST_AREA_WEIGHTS[item.area] ?? 0,
        totalScore: 0,
        count: 0
      };
    }
    buckets[item.area].totalScore += Number(item.score || 0);
    buckets[item.area].count += 1;
  });

  return Object.values(buckets)
    .map((entry) => {
      const avgScore = entry.count ? entry.totalScore / entry.count : 0;
      return {
        area: entry.area,
        weight: entry.weight,
        avgScore,
        weightedContribution: (entry.weight * avgScore) / 100
      };
    })
    .sort((a, b) => b.weight - a.weight || a.area.localeCompare(b.area));
}

function resolveTemplateForEmployee(employee) {
  const rule = state.routeRules
    .filter((item) => item.active)
    .sort((a, b) => a.priority - b.priority)
    .find((item) => item.companyId === employee.companyId && item.departmentId === employee.departmentId);

  if (!rule) {
    return null;
  }

  return state.templates.find((template) => template.id === rule.templateId) || null;
}

function managersForCompany(companyId, excludedEmployeeId = null) {
  return state.employees.filter((employee) => {
    const sameCompany = companyId ? employee.companyId === companyId : true;
    const notExcluded = excludedEmployeeId ? employee.id !== excludedEmployeeId : true;
    return sameCompany && notExcluded;
  });
}

function departmentsForCompany(companyId) {
  return state.org.departments.filter((department) => (companyId ? department.companyId === companyId : true));
}

function isDepartmentInCompany(departmentId, companyId) {
  const department = state.org.departments.find((item) => item.id === departmentId);
  return Boolean(department && department.companyId === companyId);
}

function isValidManagerAssignment(managerId, companyId, employeeId) {
  if (!managerId) {
    return true;
  }
  if (managerId === employeeId) {
    return false;
  }

  const manager = state.employees.find((item) => item.id === managerId);
  return Boolean(manager && manager.companyId === companyId);
}

function groupBy(items, keyFn) {
  return items.reduce((accumulator, item) => {
    const key = keyFn(item);
    accumulator[key] = (accumulator[key] || 0) + 1;
    return accumulator;
  }, {});
}

function buildReportPayload(scopedEmployeesData, scopedGoals, scopedReviews) {
  const checklistAreaSummary = computeAreaScores(state.checklist);
  return {
    generatedAt: new Date().toISOString(),
    actor: getActiveUser().name,
    role: getActiveUser().role,
    totals: {
      employees: scopedEmployeesData.length,
      goals: scopedGoals.length,
      reviews: scopedReviews.length,
      weightedChecklistScore: Number(computeWeightedScore(state.checklist).toFixed(2))
    },
    checklistAreaSummary,
    employees: scopedEmployeesData.map((employee) => ({
      name: employee.name,
      email: employee.email,
      title: employee.title,
      company: nameById(state.org.companies, employee.companyId),
      department: nameById(state.org.departments, employee.departmentId),
      assignedTemplate: resolveTemplateForEmployee(employee)?.name || null
    })),
    checklistItems: state.checklist
  };
}

function toCsv(rows) {
  if (!rows.length) {
    return "";
  }

  const headers = Object.keys(rows[0]);
  const lines = rows.map((row) =>
    headers
      .map((header) => `"${String(row[header] ?? "").replaceAll("\"", "\"\"")}"`)
      .join(",")
  );
  return `${headers.join(",")}\n${lines.join("\n")}`;
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function canManageEmployees(user) {
  return user.role === "Admin" || user.role === "HR";
}

function canManageGoals(user) {
  return ["Admin", "HR", "Manager"].includes(user.role);
}

function canDeleteGoal(user, goal) {
  return user.role === "Admin" || user.role === "HR" || goal.createdByUserId === user.id;
}

function reviewActions(user, review) {
  if (review.status === "Approved") {
    return [];
  }

  const actions = [];
  if (review.status === "Draft" && ["Employee", "Admin"].includes(user.role)) {
    actions.push({ label: "Submit Self", next: "Self Submitted" });
  }
  if (review.status === "Self Submitted" && ["Manager", "Admin"].includes(user.role)) {
    actions.push({ label: "Manager Review", next: "Manager Review" });
  }
  if (review.status === "Manager Review" && ["HR", "Admin"].includes(user.role)) {
    actions.push({ label: "HR Calibrate", next: "HR Calibrated" });
  }
  if (review.status === "HR Calibrated" && ["HR", "Admin"].includes(user.role)) {
    actions.push({ label: "Approve", next: "Approved" });
  }

  return actions;
}

function scopedEmployees(user) {
  if (["Admin", "HR", "Auditor"].includes(user.role)) {
    return state.employees;
  }

  if (user.role === "Employee") {
    return state.employees.filter((employee) => employee.id === user.employeeId);
  }

  if (user.role === "Manager") {
    const managerEmployeeId = user.employeeId;
    return state.employees.filter((employee) => employee.id === managerEmployeeId || employee.managerId === managerEmployeeId);
  }

  return [];
}

function permissionSummary(role) {
  const map = {
    Admin: "Full access: org, employees, goals, reviews, template routing, reports, and checklist editing.",
    HR: "Can manage employees, goals, templates/rules, review calibration/approval, exports, and scorecard updates.",
    Manager: "Can view self + direct reports, create scoped goals, and perform manager review stage.",
    Employee: "Can view own records and contribute to self stage in review workflow.",
    Auditor: "Read-only visibility for audit, scorecard oversight, and scoped report exports."
  };

  return map[role] || "No role permission mapping available.";
}

function optionList(items, firstLabel, selectedId, includeEmpty = false) {
  const first = `<option value="${includeEmpty ? "" : "all"}">${firstLabel}</option>`;
  const rest = items
    .map((item) => {
      const selected = item.id === selectedId ? "selected" : "";
      const label = item.name || item.title;
      return `<option value="${item.id}" ${selected}>${label}</option>`;
    })
    .join("");
  return `${first}${rest}`;
}

function panel(id) {
  return document.getElementById(id);
}

function setActiveTab(id) {
  state.session.activeTab = id;
  saveState();

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === id);
  });

  document.querySelectorAll(".panel").forEach((section) => {
    section.classList.toggle("active", section.id === id);
  });
}

function getActiveUser() {
  return state.users.find((user) => user.id === state.session.activeUserId) || state.users[0];
}

function nameById(items, id) {
  const record = items.find((item) => item.id === id);
  return record ? record.name : "-";
}

function uid() {
  return crypto.randomUUID();
}

function isoToday() {
  return new Date().toISOString().slice(0, 10);
}

function randomRating() {
  return Math.floor(Math.random() * 2) + 3;
}

function escapeAttr(value) {
  return String(value || "").replaceAll("\"", "&quot;");
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return structuredClone(seedState);
  }

  try {
    const parsed = JSON.parse(raw);
    const valid = parsed && parsed.users && parsed.employees && parsed.org && parsed.goals && parsed.reviews && parsed.checklist;
    if (!valid) {
      return structuredClone(seedState);
    }

    if (!parsed.session || !parsed.session.activeUserId) {
      parsed.session = { activeTab: "dashboard", activeUserId: parsed.users[0].id };
    }

    if (!Array.isArray(parsed.templates)) {
      parsed.templates = structuredClone(seedState.templates);
    }
    if (!Array.isArray(parsed.routeRules)) {
      parsed.routeRules = structuredClone(seedState.routeRules);
    }
    const checklistLooksDetailed =
      Array.isArray(parsed.checklist) &&
      parsed.checklist.length > 0 &&
      parsed.checklist.every((item) => item.code && item.requirement && item.whereToLook);
    if (!checklistLooksDetailed) {
      parsed.checklist = structuredClone(seedState.checklist);
    }

    return parsed;
  } catch {
    return structuredClone(seedState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getTransient(key, fallback) {
  if (!state.session.transient) {
    state.session.transient = {};
  }
  return state.session.transient[key] ?? fallback;
}

function setTransient(key, value) {
  if (!state.session.transient) {
    state.session.transient = {};
  }
  state.session.transient[key] = value;
  saveState();
}

render();

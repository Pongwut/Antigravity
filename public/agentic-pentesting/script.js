const ARCH_DATA = [
  {
    title: "Coordinator / Supervisor Agent",
    desc: "Acts as the strategic planner. It decomposes the high-level objective into a test plan, prioritizes targets, spawns specialist sub-agents in parallel, and continuously re-plans as new intelligence arrives. In disciplined architectures, the coordinator never runs exploits directly.",
    inputs: "Target scope, engagement goals, shared memory updates",
    outputs: "Task assignments, sub-agent spawns, re-prioritized attack paths"
  },
  {
    title: "Specialist Sub-Agents",
    desc: "Focused agents equipped with tailored prompts and narrow toolsets—such as reconnaissance, authentication/BOLA (IDOR), injection/XSS, cloud/IAM, or white-box source-code analysis. Specialization prevents context dilution and keeps reasoning sharp.",
    inputs: "Scoped hypothesis, relevant endpoints or code snippets",
    outputs: "Probe results, chained attack steps, candidate findings"
  },
  {
    title: "Shared Memory & Context Layer",
    desc: "Maintains a live graph of the attack surface (hosts, endpoints, parameters, credentials, auth flows, and prior findings). When a recon agent discovers an undocumented API route, an authorization agent can immediately test it.",
    inputs: "Recon artifacts, HTTP responses, source code, API specs",
    outputs: "Queryable attack-surface state shared across all active agents"
  },
  {
    title: "Sandboxed Tool & Execution Layer",
    desc: "Executes real offensive utilities—nmap, sqlmap, headless browsers, custom HTTP clients, or MCP servers wrapping 100+ security tools—inside isolated Docker containers or VMs so every command is contained and auditable.",
    inputs: "Structured tool calls or CLI commands from sub-agents",
    outputs: "Raw stdout/stderr, HTTP captures, DOM snapshots"
  },
  {
    title: "Independent Validators & Guardrails",
    desc: "Separates discovery from confirmation. Deterministic validators re-run candidate exploits to prove reproducibility and filter hallucinations, while pre-execution safety judges enforce allowlisted scopes, rate limits, and non-destructive policies.",
    inputs: "Candidate PoCs, proposed commands, rules of engagement",
    outputs: "Verified exploit proofs, blocked unsafe actions, audit logs"
  }
];

const LOOP_DATA = [
  {
    title: "1. Context Ingestion & Reconnaissance",
    desc: "The agent maps the target surface—cataloging hosts, open ports, API routes, parameters, and authentication flows—combining active probing with any supplied source code or API documentation.",
    trace: `[RECON_AGENT] Crawled OpenAPI spec + JS bundles on staging.example.internal
[RECON_AGENT] Discovered 42 endpoints (7 undocumented under /api/v2/admin/*)
[MEMORY_SYNC] Indexed parameter 'account_id' on GET /api/v2/export`
  },
  {
    title: "2. Hypothesis Generation",
    desc: "Rather than spraying signatures blindly, the coordinator ranks concrete attack hypotheses based on observed behavior, auth boundaries, and high-value assets.",
    trace: `[COORDINATOR] Hypothesis #1 (High): /api/v2/export accepts arbitrary 'account_id'
[COORDINATOR] Check if tenant authorization is enforced for low-priv JWT
[COORDINATOR] Spawning sub-agent: authz_bola_tester`
  },
  {
    title: "3. Adaptive Exploitation & Chaining",
    desc: "Sub-agents craft targeted payloads, read live server responses, adapt to filters or WAF blocks, and chain multiple weaknesses into a full attack path.",
    trace: `[BOLA_AGENT] Sent GET /api/v2/export?account_id=1042 with UserA token -> 403 Forbidden
[BOLA_AGENT] Retrying via batch endpoint POST /api/v2/export/bulk with array [1042]
[BOLA_AGENT] Response: 200 OK (returned signed S3 download URL for Tenant 1042)`
  },
  {
    title: "4. Deterministic Validation (Proof of Exploit)",
    desc: "An independent validator reproduces the finding non-destructively using isolated test fixtures. Findings that cannot be deterministically proven are dropped or downgraded to informational.",
    trace: `[VALIDATOR] Replaying clean PoC against authorized test tenants (TenantA -> TenantB)
[VALIDATOR] Confirmed unauthorized cross-tenant read (SHA256 marker matched)
[VALIDATOR] Status: VERIFIED (High / CWE-639 IDOR)`
  },
  {
    title: "5. Reporting & Continuous Re-testing",
    desc: "Confirmed vulnerabilities are exported with reproduction traces, severity mapping, and remediation guidance. Once patched, the agent automatically re-runs the PoC to verify closure.",
    trace: `[REPORTER] Exported reproducible curl PoC + HTTP trace to Jira / SARIF
[CI_HOOK]  Patch commit 8f3a1c deployed -> Re-running validator PoC
[VALIDATOR] POST /api/v2/export/bulk returned 403 Forbidden -> Finding CLOSED`
  }
];

const ECOSYSTEM = {
  commercial: [
    { name: "XBOW", desc: "Autonomous web & API pentesting platform with parallel agents and deterministic exploit validators; reached #1 on HackerOne's US leaderboard in June 2025." },
    { name: "Horizon3.ai (NodeZero)", desc: "Autonomous internal, external, cloud, and Active Directory penetration testing focused on proving real attack paths." },
    { name: "Pentera", desc: "Automated security validation and autonomous attack-chain execution across enterprise networks and web surfaces." },
    { name: "Escape & Hadrian", desc: "Agentic external attack surface and API security platforms using multi-agent orchestration for continuous validation." },
    { name: "Aikido & Astra Security", desc: "Developer-focused continuous AI pentesting combining autonomous exploration with human-validated assurance." },
    { name: "Synack & Terra Security", desc: "Hybrid agentic + human-in-the-loop pentesting platforms pairing AI breadth with vetted security researchers." }
  ],
  opensource: [
    { name: "PentAGI", desc: "Self-hosted, general-purpose multi-agent pentesting system that plans and executes Kali Linux tools inside isolated Docker sandboxes." },
    { name: "PentestGPT", desc: "Pioneering academic open-source framework (reasoning, generation, parsing modules) that evolved from an assistant into an autonomous pipeline." },
    { name: "Strix", desc: "Open-source multi-agent CLI framework for applications, source code, and APIs built to integrate into CI/CD and prove bugs dynamically." },
    { name: "Shannon (Keygraph)", desc: "White-box autonomous web & API pentesting agent that reads source code and reports only vulnerabilities it successfully exploits." },
    { name: "HexStrike AI", desc: "Model Context Protocol (MCP) server and orchestration layer connecting LLM agents to 150+ offensive security tools." },
    { name: "ARTEMIS (Stanford)", desc: "Open-sourced multi-agent research scaffold validated on a live 8,000-host enterprise network against 10 OSCP-certified human testers." }
  ]
};

// Reading progress bar
const progressBar = document.getElementById("progress-bar");
window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
  progressBar.style.width = pct + "%";
});

// Scroll-spy TOC
const sections = document.querySelectorAll("section[id]");
const tocLinks = document.querySelectorAll(".toc-link");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        tocLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  },
  { rootMargin: "-20% 0px -65% 0px" }
);
sections.forEach((sec) => observer.observe(sec));

// Architecture explorer
const archButtons = document.querySelectorAll(".arch-btn");
const archTitle = document.getElementById("arch-title");
const archDesc = document.getElementById("arch-desc");
const archInputs = document.getElementById("arch-inputs");
const archOutputs = document.getElementById("arch-outputs");

function renderArch(index) {
  const item = ARCH_DATA[index];
  archButtons.forEach((btn, i) => btn.classList.toggle("active", i === index));
  archTitle.textContent = item.title;
  archDesc.textContent = item.desc;
  archInputs.textContent = item.inputs;
  archOutputs.textContent = item.outputs;
}

archButtons.forEach((btn, idx) => {
  btn.addEventListener("click", () => renderArch(idx));
});
renderArch(0);

// Execution loop stepper
const loopButtons = document.querySelectorAll(".loop-step-btn");
const loopTitle = document.getElementById("loop-title");
const loopDesc = document.getElementById("loop-desc");
const loopTrace = document.getElementById("loop-trace");

function renderLoop(index) {
  const item = LOOP_DATA[index];
  loopButtons.forEach((btn, i) => btn.classList.toggle("active", i === index));
  loopTitle.textContent = item.title;
  loopDesc.textContent = item.desc;
  loopTrace.textContent = item.trace;
}

loopButtons.forEach((btn, idx) => {
  btn.addEventListener("click", () => renderLoop(idx));
});
renderLoop(0);

// Ecosystem tabs
const tabButtons = document.querySelectorAll(".tab-btn");
const toolGrid = document.getElementById("tool-grid");

function renderTools(category) {
  tabButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === category));
  toolGrid.innerHTML = ECOSYSTEM[category]
    .map(
      (t) =>
        `<article class="tool-item"><div class="tool-name">${t.name}</div><p class="tool-desc">${t.desc}</p></article>`
    )
    .join("");
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => renderTools(btn.dataset.tab));
});
renderTools("commercial");

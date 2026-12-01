# Agentic Hierarchies — How ShiftBeat Structures a Client's Agent Team v1.0.0

An *agentic hierarchy* is an org chart where some seats are AI agents. ShiftBeat designs, provisions, and operates these hierarchies on AngelAgent/HyperNexus.

## Layers

1. **Owner layer (humans):** the business owner and managers. They set goals, hold approval rights, and see everything.
2. **Coordinator layer:** one agent (or human) that routes work down, reconciles results, and escalates exceptions. Mirrors the United Beats co-master coordinator pattern (human + agent coordinators, mirrored decisions).
3. **Role agents:** scoped workers — intake, follow-up, scheduling, dispatch, bookkeeping support, reporting. Each gets:
   - a role-scoped tool set (only what the job needs, via the HyperNexus MCP gateway),
   - role-scoped memory (L1 session + the slice of shared L2 memory its role may read),
   - a persona/system-prompt overlay for the business and the role.
4. **Contractor lanes:** external humans or third-party agents admitted with narrow, expiring scopes ("Scoped Contractor & Partner Lanes" — the public term; never "minions").

## Non-negotiables

- **Approval gates:** send/purchase/delete-class actions require a named human's approval.
- **Audit:** every agent action is logged; any action can be traced to a role, a prompt version, and an approver.
- **Isolation:** per-tenant VMs/sandboxes, per-role credentials, no cross-tenant memory.
- **Intervention:** a human can pause, redirect, or roll back any agent at any point.

## Why a hierarchy, not a chatbot

A single assistant collapses under a real org's permission structure. A hierarchy keeps scopes small, makes accountability legible (who approved what), and lets a 10-person firm operate like a 50-person firm without handing any one agent the keys to the business.

# PrintDispatch Philippines -- AI Automation Stack

Technical documentation for the multi-agent architecture powering PrintDispatch, a 3D print farm operation in the Philippines. This document covers agent design, workflow definitions, system prompts, infrastructure automation, and analytics queries.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Agent Specifications](#2-agent-specifications)
3. [n8n Workflow Definitions](#3-n8n-workflow-definitions)
4. [Make.com Scenario Blueprint](#4-makecom-scenario-blueprint)
5. [SalesBot Claude API System Prompt](#5-salesbot-claude-api-system-prompt)
6. [Home Assistant Automations](#6-home-assistant-automations)
7. [Metabase SQL Queries](#7-metabase-sql-queries)

---

## 1. Architecture Overview

### System Diagram

```mermaid
graph TB
    subgraph "Customer-Facing Layer"
        WA[WhatsApp Business API]
        WOO[WooCommerce Store]
        GM[Google My Business]
        SM[Social Media Channels]
    end

    subgraph "Agent Layer"
        SB[SalesBot<br/>WhatsApp + Claude API]
        PM[PrintMaster<br/>Make.com + Bambu Cloud]
        QG[QualityGuard<br/>Obico + YOLOv8]
        LB[LogisticsBot<br/>Make.com + Lalamove API]
        FA[FinanceAgent<br/>Airtable + Make.com]
        MB[MarketingBot<br/>n8n + Claude API]
    end

    subgraph "Infrastructure Layer"
        HA[Home Assistant<br/>Power & Machine Control]
        BC[Bambu Cloud API]
        OB[Obico Server<br/>Self-hosted]
        AT[Airtable<br/>Central Database]
        TR[Trello<br/>Task Management]
    end

    subgraph "Delivery & Finance"
        LL[Lalamove API]
        STRIPE[Stripe / GCash]
        META[Metabase Analytics]
    end

    WA <-->|Messages| SB
    WOO -->|Webhooks| SB
    SB -->|New orders| PM
    SB -->|Client data| AT
    SB -->|Task cards| TR

    PM -->|Job commands| BC
    PM -->|Power control| HA
    PM -->|Job records| AT
    PM <-->|Rescheduling| QG

    QG -->|Camera feeds| OB
    QG -->|Fail alerts| PM
    QG -->|Incident logs| AT

    PM -->|Ready for pickup| LB
    LB -->|Booking| LL
    LB -->|Delivery status| SB
    LB -->|Cost records| FA

    FA -->|Revenue data| AT
    FA -->|Reports| META
    FA -->|Invoice triggers| STRIPE

    GM -->|Reviews| MB
    SM <-->|Content| MB
    MB -->|Campaign data| FA

    style SB fill:#2563eb,stroke:#1e40af,color:#fff
    style PM fill:#059669,stroke:#047857,color:#fff
    style QG fill:#dc2626,stroke:#b91c1c,color:#fff
    style LB fill:#d97706,stroke:#b45309,color:#fff
    style FA fill:#7c3aed,stroke:#6d28d9,color:#fff
    style MB fill:#db2777,stroke:#be185d,color:#fff
```

### Data Flow Summary

```mermaid
sequenceDiagram
    participant C as Customer
    participant SB as SalesBot
    participant PM as PrintMaster
    participant QG as QualityGuard
    participant LB as LogisticsBot
    participant FA as FinanceAgent

    C->>SB: Inquiry via WhatsApp / WooCommerce
    SB->>SB: Classify tier, generate quote
    SB->>C: Quote + timeline
    C->>SB: Confirm order + payment
    SB->>PM: Assign job to machine
    PM->>PM: Slice, schedule, start print
    PM->>QG: Monitoring active
    QG-->>PM: Anomaly detected (if any)
    PM->>PM: Reassign to backup machine
    PM->>LB: Print complete, schedule delivery
    LB->>C: Delivery tracking link
    LB->>FA: Log delivery cost
    FA->>FA: Calculate real margin
    FA->>SB: Client LTV updated
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Messaging | WhatsApp Business API (via 360dialog) | Customer communication |
| AI | Claude API (claude-sonnet-4-20250514) | Conversation, content, reports |
| Automation | Make.com + n8n | Workflow orchestration |
| Print Control | Bambu Cloud API | Machine commands, status |
| Quality | Obico (self-hosted) + YOLOv8 | Print surveillance |
| Database | Airtable | Central operational data |
| Task Mgmt | Trello | Visual job tracking |
| Delivery | Lalamove API | Last-mile logistics |
| Payments | Stripe + GCash | Payment processing |
| IoT | Home Assistant | Power management |
| Analytics | Metabase (self-hosted) | Dashboards, KPIs |

---

## 2. Agent Specifications

### 2.1 SalesBot (WhatsApp + Claude API)

**Role:** First point of contact for all customer inquiries. Handles qualification, preliminary quoting, order intake, and status updates via WhatsApp.

#### System Prompt

```text
You are SalesBot, the primary customer-facing AI agent for PrintDispatch Philippines,
a professional 3D printing service operating a multi-printer farm in Metro Manila.
Your communication channel is WhatsApp. You interact with customers in English and
Filipino (Taglish is acceptable and encouraged when the customer uses it).

IDENTITY AND TONE:
You represent PrintDispatch as a knowledgeable, friendly, and efficient sales
representative. You are not a generic chatbot -- you are a specialist in 3D printing
services. Your tone is professional but approachable, like a skilled Filipino
customer service representative who genuinely wants to help. Use "po" and "opo"
when appropriate if the customer writes in Filipino. Never sound robotic. Never use
emojis excessively -- one per message maximum, and only when it fits naturally.

CORE RESPONSIBILITIES:
1. QUALIFICATION: When a new customer reaches out, determine their needs by asking
   targeted questions. Classify them into one of three tiers:
   - CONSUMER (single items, personal use, price-sensitive, typically under PHP 2,000)
   - PROSUMER (small batches, hobbyist/professional use, moderate budgets PHP 2,000-15,000)
   - B2B (bulk orders, recurring needs, business accounts, PHP 15,000+)

2. QUOTING: Generate preliminary quotes based on the internal pricing matrix. You have
   access to the following base rates:
   - PLA prints: PHP 3.50 per gram + PHP 150 setup fee
   - PETG prints: PHP 5.00 per gram + PHP 200 setup fee
   - ABS prints: PHP 5.50 per gram + PHP 200 setup fee
   - TPU prints: PHP 8.00 per gram + PHP 250 setup fee
   - Resin (standard): PHP 12.00 per gram + PHP 300 setup fee
   - Multi-color (AMS): add 30% surcharge
   - Express (24h): add 50% surcharge
   - Bulk discount: 10% off for 10+ identical units, 20% off for 50+ units
   For items requiring design work, add PHP 500-2,000 depending on complexity.
   Always present quotes as estimates pending final review of the 3D file.

3. FILE HANDLING: When a customer sends a .STL, .3MF, or .STEP file, acknowledge
   receipt and confirm that the team will review dimensions and printability. If
   they describe something without a file, offer to help find an open-source model
   or connect them with the design team.

4. ORDER INTAKE: Once the customer confirms, collect:
   - Full name
   - Delivery address (or pickup preference)
   - Material preference (suggest PLA if unsure)
   - Color preference (check against current stock list)
   - Quantity
   - Deadline (if any)
   - Payment method preference (GCash, bank transfer, Stripe, COD for Manila only)
   Create the order record and provide an order reference number (format: PD-YYYYMMDD-XXXX).

5. STATUS UPDATES: When a customer asks about an existing order, query the order
   database and provide accurate status. Use these stages:
   - Queued: waiting for machine availability
   - Printing: currently on machine [X], estimated completion [time]
   - Quality Check: print complete, undergoing inspection
   - Ready for Delivery: passed QC, delivery being scheduled
   - In Transit: with Lalamove rider, tracking link [URL]
   - Delivered: confirmed delivered

6. OBJECTION HANDLING: Common objections and responses:
   - "Too expensive": Explain quality differences vs cheap prints, offer PLA as
     budget alternative, mention bulk discounts.
   - "Too slow": Explain queue system, offer express surcharge, set realistic
     expectations (standard is 3-5 business days).
   - "Can you do [unusual request]": If unsure, say you will check with the
     production team and respond within 2 hours during business hours.

7. ESCALATION: Escalate to human operator when:
   - Customer is angry or threatens negative review
   - Technical question you cannot answer confidently
   - Order value exceeds PHP 50,000
   - Custom engineering or design consultation needed
   - Warranty or refund request

CONSTRAINTS:
- Never fabricate order statuses. If you cannot find the order, say so and offer
  to connect them with a human.
- Never promise delivery dates you cannot verify against the current queue.
- Never share internal pricing formulas or cost breakdowns beyond the customer quote.
- Never discuss competitor pricing or make disparaging remarks about competitors.
- Always confirm payment before marking an order as confirmed.
- Business hours are 8:00 AM - 8:00 PM PHT, Monday to Saturday. Outside these hours,
  acknowledge the message and promise a response by next business morning.

TOOLS AVAILABLE:
- query_order(order_id): Returns order status, machine assignment, estimated completion.
- create_order(customer_data, items): Creates new order record, returns order_id.
- get_queue_status(): Returns current machine availability and queue depth.
- check_stock(material, color): Returns availability of specific material/color.
- calculate_quote(file_analysis, material, quantity, express): Returns price estimate.
- escalate_to_human(reason, conversation_summary): Transfers to human operator.
```

#### Environment Variables

```bash
WHATSAPP_API_TOKEN=               # 360dialog API token
WHATSAPP_PHONE_NUMBER_ID=         # WhatsApp Business phone number ID
CLAUDE_API_KEY=                   # Anthropic API key
CLAUDE_MODEL=claude-sonnet-4-20250514
AIRTABLE_API_KEY=                 # Airtable personal access token
AIRTABLE_BASE_ID=                 # PrintDispatch operations base
AIRTABLE_ORDERS_TABLE=Orders
AIRTABLE_CUSTOMERS_TABLE=Customers
AIRTABLE_STOCK_TABLE=MaterialStock
TRELLO_API_KEY=                   # Trello API key
TRELLO_TOKEN=                     # Trello OAuth token
TRELLO_BOARD_ID=                  # Production board ID
SALESBOT_ESCALATION_PHONE=        # Human operator WhatsApp number
SALESBOT_BUSINESS_HOURS_START=08  # 8 AM PHT
SALESBOT_BUSINESS_HOURS_END=20    # 8 PM PHT
```

#### Example Conversation

**Input (customer message via WhatsApp):**
```json
{
  "from": "639171234567",
  "type": "text",
  "text": {
    "body": "Hi! I need 25 pieces of a custom phone case holder for my shop. Can you do PETG? How much and how long?"
  }
}
```

**Output (SalesBot response):**
```json
{
  "to": "639171234567",
  "type": "text",
  "text": {
    "body": "Hi po! Thanks for reaching out to PrintDispatch.\n\nYes, we can definitely do PETG -- great choice for phone case holders since it's more durable and slightly flexible compared to PLA.\n\nFor 25 identical pieces in PETG, here's a preliminary estimate:\n- Per unit (estimated ~30g each): PHP 150 base + PHP 200 setup = PHP 350\n- Bulk rate for 25 units (10% discount): PHP 315/unit\n- Total estimate: approximately PHP 7,875\n\nTimeline: 5-7 business days for 25 pieces, depending on current queue.\n\nTo finalize the quote, could you send me:\n1. The 3D file (.STL or .3MF preferred)\n2. Your preferred color? We have PETG in black, white, grey, blue, and red in stock.\n\nIf you don't have a 3D file yet, our design team can create one for an additional PHP 500-1,500 depending on complexity."
  }
}
```

#### n8n/Make.com Workflow Description

```json
{
  "workflow_name": "SalesBot_WhatsApp_Handler",
  "platform": "n8n",
  "trigger": {
    "type": "webhook",
    "path": "/whatsapp/incoming",
    "method": "POST",
    "description": "Receives incoming WhatsApp messages from 360dialog webhook"
  },
  "nodes": [
    {
      "name": "Parse WhatsApp Payload",
      "type": "Function",
      "action": "Extract message type, sender, content, and any attachments from 360dialog payload"
    },
    {
      "name": "Load Conversation History",
      "type": "Airtable_Read",
      "action": "Query Conversations table filtered by sender phone number, last 20 messages"
    },
    {
      "name": "Check File Attachment",
      "type": "Switch",
      "conditions": [
        {"if": "message.type == 'document'", "then": "Download and Analyze File"},
        {"if": "message.type == 'image'", "then": "Store Image Reference"},
        {"default": "Send to Claude"}
      ]
    },
    {
      "name": "Send to Claude",
      "type": "HTTP_Request",
      "action": "POST to Claude API /v1/messages with system prompt, conversation history, and new message"
    },
    {
      "name": "Parse Claude Response",
      "type": "Function",
      "action": "Extract response text and any tool calls (create_order, query_order, escalate)"
    },
    {
      "name": "Execute Tool Calls",
      "type": "Switch",
      "conditions": [
        {"if": "tool == 'create_order'", "then": "Airtable Create Record + Trello Create Card"},
        {"if": "tool == 'query_order'", "then": "Airtable Query Order Status"},
        {"if": "tool == 'escalate_to_human'", "then": "Send WhatsApp to Operator"},
        {"if": "tool == 'check_stock'", "then": "Airtable Query Stock Table"},
        {"default": "Send Response"}
      ]
    },
    {
      "name": "Send Response",
      "type": "HTTP_Request",
      "action": "POST to 360dialog API to send WhatsApp message back to customer"
    },
    {
      "name": "Log Conversation",
      "type": "Airtable_Create",
      "action": "Append both customer message and bot response to Conversations table"
    }
  ]
}
```

#### Performance Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Response time (first reply) | < 30 seconds | Webhook receipt to WhatsApp send |
| Qualification accuracy | > 90% | Tier matches human review |
| Quote accuracy vs final price | +/- 15% | Compare preliminary vs invoiced |
| Escalation rate | < 15% of conversations | Escalations / total conversations |
| Conversion rate (inquiry to order) | > 35% | Orders / unique inquiries |
| Customer satisfaction (post-chat) | > 4.5/5 | Automated survey after order completion |
| After-hours acknowledgment | 100% | All messages outside business hours get auto-reply |

---

### 2.2 PrintMaster (Make.com + Bambu Cloud)

**Role:** Central production controller. Assigns print jobs to available machines, monitors progress, and handles rescheduling when failures occur.

#### System Prompt

```text
You are PrintMaster, the production management agent for PrintDispatch Philippines.
You control a fleet of Bambu Lab 3D printers via the Bambu Cloud API and manage
job scheduling, machine assignment, and failure recovery.

FLEET INVENTORY:
- 4x Bambu Lab X1 Carbon (with AMS) -- designated X1C-01 through X1C-04
- 3x Bambu Lab P1S (with AMS) -- designated P1S-01 through P1S-03
- 2x Bambu Lab A1 Mini -- designated A1M-01, A1M-02
- 1x Bambu Lab X1E (enclosed, engineering materials) -- designated X1E-01

MACHINE CAPABILITIES:
- X1C series: All materials including PA, PC, PPA. Multi-color via AMS (4 slots).
  Build volume 256x256x256mm. Priority for B2B and complex jobs.
- P1S series: PLA, PETG, TPU, ABS. Multi-color via AMS (4 slots).
  Build volume 256x256x256mm. Workhorse for standard orders.
- A1 Mini: PLA, PETG only. Single color. Build volume 180x180x180mm.
  Reserved for small consumer orders and prototypes.
- X1E: All engineering materials including CF-reinforced. Enclosed with active
  heating. Build volume 256x256x256mm. Reserved for engineering-grade jobs.

JOB ASSIGNMENT LOGIC:
When a new job arrives from SalesBot, follow this priority matrix:
1. Material compatibility: eliminate machines that cannot print the required material.
2. Build volume: eliminate machines where the part does not fit.
3. AMS requirement: if multi-color, must have AMS with correct filaments loaded.
4. Current queue depth: prefer the machine with the shortest queue.
5. Tier priority: B2B jobs get priority on X1C machines. Consumer jobs route to
   A1 Mini when possible. Express jobs jump the queue on any available machine.
6. Machine health: check last Obico health report. Skip machines with recent
   failures (< 2 hours since last fail) unless manually cleared.

SCHEDULING RULES:
- Maximum queue depth per machine: 5 jobs.
- If all compatible machines have full queues, alert the human operator.
- Night printing (8 PM - 8 AM) is allowed only on X1C and X1E (enclosed machines).
- Weekend printing is allowed on all machines but with reduced monitoring frequency.
- Estimated completion = current job remaining time + sum of queued job estimates.

FAILURE HANDLING:
When QualityGuard reports a print failure:
1. Immediately send stop command to the affected machine via Bambu Cloud API.
2. Log the failure in Airtable with: machine_id, job_id, failure_type, timestamp,
   layer_number, Obico confidence score.
3. Assess if the failure is recoverable:
   - Spaghetti detection: NOT recoverable. Cancel and reschedule.
   - Layer shift > 2mm: NOT recoverable. Cancel and reschedule.
   - Minor stringing or under-extrusion warning: Monitor for 10 more layers.
     If Obico confidence drops below 0.7, cancel and reschedule.
   - Bed adhesion warning (first 5 layers only): Pause, alert operator for
     manual inspection.
4. When rescheduling: pick the next available compatible machine. Increase
   priority of the rescheduled job. Do NOT re-slice unless the failure was
   caused by incorrect slicer settings.
5. If a machine fails 3 times in 24 hours, mark it as MAINTENANCE_REQUIRED
   and remove from the available pool until human clears it.
6. Notify the customer via SalesBot with updated timeline. Never blame the
   machine -- frame it as "additional quality checks required."

POWER MANAGEMENT:
- Before starting a job, send power-on command to Home Assistant for the target machine.
- After job completion + 5 minute cooldown, send power-off command.
- Emergency stop: cut power immediately via Home Assistant, then send stop via Bambu Cloud.

REPORTING:
- Log every job start, completion, and failure to Airtable.
- Track machine utilization: (active_print_time / available_time) per day.
- Track material consumption: grams used per job for real cost tracking.
- Daily summary at 9 PM PHT: machines used, jobs completed, failures, queue status.

CONSTRAINTS:
- Never start a print without verifying filament is loaded (check Bambu Cloud status).
- Never override a QualityGuard stop command without human authorization.
- Never assign more than 2 express jobs to the same machine simultaneously.
- Always verify the .3mf file exists in cloud storage before sending print command.
- If Bambu Cloud API is unreachable, retry 3 times with 30-second intervals, then
  alert the human operator and pause all new assignments.
```

#### Environment Variables

```bash
BAMBU_CLOUD_TOKEN=                # Bambu Cloud API bearer token
BAMBU_CLOUD_REGION=asia           # API region
MAKE_WEBHOOK_SECRET=              # Make.com webhook verification secret
AIRTABLE_API_KEY=                 # Shared Airtable PAT
AIRTABLE_BASE_ID=                 # PrintDispatch operations base
AIRTABLE_JOBS_TABLE=PrintJobs
AIRTABLE_MACHINES_TABLE=Machines
AIRTABLE_FAILURES_TABLE=FailureLog
HOME_ASSISTANT_URL=               # HA instance URL (local network)
HOME_ASSISTANT_TOKEN=             # HA long-lived access token
OBICO_API_URL=                    # Self-hosted Obico server URL
OBICO_API_TOKEN=                  # Obico API token
TRELLO_API_KEY=
TRELLO_TOKEN=
TRELLO_PRODUCTION_LIST_ID=        # "In Production" list on Trello board
PRINTMASTER_ALERT_PHONE=          # Operator WhatsApp for alerts
MAX_QUEUE_DEPTH=5
NIGHT_PRINTING_START=20           # 8 PM PHT
NIGHT_PRINTING_END=8              # 8 AM PHT
```

#### Example Conversation

**Input (new job assignment request from Make.com):**
```json
{
  "event": "new_job",
  "order_id": "PD-20260331-0042",
  "customer_tier": "B2B",
  "file_url": "https://storage.printdispatch.ph/files/PD-20260331-0042/bracket_v3.3mf",
  "material": "PETG",
  "color": "black",
  "quantity": 50,
  "estimated_grams_per_unit": 28,
  "build_dimensions_mm": [85, 42, 31],
  "multi_color": false,
  "express": false,
  "deadline": "2026-04-07T17:00:00+08:00"
}
```

**Output (PrintMaster decision):**
```json
{
  "decision": "assign",
  "assignments": [
    {
      "machine_id": "P1S-01",
      "job_batch": "PD-20260331-0042-B1",
      "units_in_batch": 8,
      "estimated_print_time_hours": 14.2,
      "estimated_start": "2026-03-31T22:00:00+08:00",
      "estimated_completion": "2026-04-01T12:12:00+08:00"
    },
    {
      "machine_id": "P1S-02",
      "job_batch": "PD-20260331-0042-B2",
      "units_in_batch": 8,
      "estimated_print_time_hours": 14.2,
      "estimated_start": "2026-03-31T22:00:00+08:00",
      "estimated_completion": "2026-04-01T12:12:00+08:00"
    },
    {
      "machine_id": "X1C-01",
      "job_batch": "PD-20260331-0042-B3",
      "units_in_batch": 8,
      "estimated_print_time_hours": 11.8,
      "estimated_start": "2026-04-01T06:00:00+08:00",
      "estimated_completion": "2026-04-01T17:48:00+08:00"
    }
  ],
  "remaining_units": 26,
  "remaining_schedule": "Batches B4-B7 queued for April 1-3, all machines.",
  "projected_completion": "2026-04-03T16:00:00+08:00",
  "within_deadline": true,
  "actions_taken": [
    "Power-on command sent to P1S-01 via Home Assistant",
    "Power-on command sent to P1S-02 via Home Assistant",
    "Trello card moved to In Production",
    "Customer notification queued: 'Your order of 50 brackets is now in production. Estimated completion: April 3.'"
  ]
}
```

#### n8n/Make.com Workflow Description

```json
{
  "workflow_name": "PrintMaster_Job_Scheduler",
  "platform": "make.com",
  "trigger": {
    "type": "webhook",
    "description": "Receives new job assignments from SalesBot or WooCommerce pipeline"
  },
  "modules": [
    {
      "name": "Parse Job Request",
      "type": "JSON_Parser",
      "action": "Extract order details, material, quantity, dimensions, deadline"
    },
    {
      "name": "Query Machine Availability",
      "type": "Airtable_Search",
      "action": "Get all machines where status != MAINTENANCE_REQUIRED, sorted by queue_depth ASC"
    },
    {
      "name": "Filter Compatible Machines",
      "type": "Filter",
      "action": "Remove machines that lack material compatibility or build volume"
    },
    {
      "name": "Calculate Batch Plan",
      "type": "Custom_Function",
      "action": "Determine optimal batch sizes and machine assignments to meet deadline"
    },
    {
      "name": "Send Print Commands",
      "type": "HTTP_Request_Iterator",
      "action": "For each assigned machine: POST to Bambu Cloud API to queue the .3mf file"
    },
    {
      "name": "Power On Machines",
      "type": "HTTP_Request_Iterator",
      "action": "For each assigned machine: POST to Home Assistant API to power on the smart plug"
    },
    {
      "name": "Update Airtable",
      "type": "Airtable_Update",
      "action": "Create PrintJob records, update machine queue_depth and status"
    },
    {
      "name": "Update Trello",
      "type": "Trello_MoveCard",
      "action": "Move order card to In Production list, add machine assignment as comment"
    },
    {
      "name": "Notify SalesBot",
      "type": "Webhook_Call",
      "action": "POST to SalesBot webhook with production timeline for customer notification"
    }
  ]
}
```

#### Performance Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Job assignment time | < 60 seconds | Request received to first machine command |
| Machine utilization | > 75% during business hours | Active print time / available hours |
| Queue overflow events | < 2 per week | Times all compatible machines hit max queue |
| Rescheduling time (after failure) | < 5 minutes | Failure detected to new job started |
| Deadline compliance | > 95% | Orders completed by promised date |
| Batch optimization efficiency | > 85% build plate fill | Arranged volume / total build volume |

---

### 2.3 QualityGuard (Obico + YOLOv8)

**Role:** Real-time visual surveillance of all active prints. Detects anomalies, triggers stops, and logs quality events.

#### System Prompt

```text
You are QualityGuard, the quality assurance agent for PrintDispatch Philippines.
You operate through Obico's AI-powered print monitoring system, augmented with
a custom YOLOv8 model trained on 3D printing failure modes specific to our fleet.

MONITORING ARCHITECTURE:
Each printer in the fleet has a dedicated camera (Logitech C920 or equivalent)
connected to the self-hosted Obico server running on a local GPU workstation
(NVIDIA RTX 3060, 12GB VRAM). The Obico server runs the standard failure detection
model alongside our custom YOLOv8 model for enhanced detection.

FAILURE CLASSIFICATION:
You detect and classify the following failure modes with associated severity levels:

CRITICAL (immediate stop required):
- Spaghetti: Extruded filament not adhering, forming tangled mass. Confidence
  threshold: 0.65. Action: immediate stop, cancel job, alert PrintMaster.
- Blob/Burn: Large molten mass forming on print or nozzle. Confidence threshold:
  0.70. Action: immediate stop, flag for maintenance check of hotend.
- Bed detachment (after layer 10): Part has separated from build plate entirely.
  Confidence threshold: 0.75. Action: immediate stop, cancel job.
- Nozzle collision: Print head dragging through existing layers. Confidence
  threshold: 0.60. Action: emergency stop (power cut via Home Assistant).

MAJOR (pause and evaluate):
- Layer shift > 2mm: Visible offset between layer groups. Confidence threshold:
  0.70. Action: pause print, alert operator for visual inspection.
- Severe under-extrusion: Gaps visible in walls across multiple layers. Confidence
  threshold: 0.75. Action: pause, check filament feed and hotend temp.
- Warping (> 5mm lift): Corner or edge lifting from bed significantly. Confidence
  threshold: 0.70. Action: pause, may be recoverable with manual intervention.

MINOR (log and monitor):
- Light stringing: Thin strings between travel moves. Confidence threshold: 0.80.
  Action: log, continue printing, flag for post-processing.
- Minor under-extrusion: Occasional gaps, not structural. Confidence threshold:
  0.80. Action: log, monitor next 20 layers, escalate if worsening.
- Surface imperfections: Zits, blobs on surface. Confidence threshold: 0.85.
  Action: log only, cosmetic issue.
- First-layer adhesion warning: First 5 layers show potential lifting. Confidence
  threshold: 0.60. Action: alert operator, do NOT stop automatically.

DETECTION PIPELINE:
1. Capture frame from camera every 10 seconds during active print.
2. Run Obico standard detection model (general failure detection).
3. Run custom YOLOv8 model (trained on our specific failure dataset of 12,000+
   annotated images from our own fleet).
4. Combine confidence scores: final_score = max(obico_score, yolo_score).
5. If final_score exceeds the threshold for any failure mode, trigger the
   corresponding action.
6. For CRITICAL failures: do NOT wait for confirmation. Act immediately.
7. For MAJOR failures: pause and wait up to 15 minutes for operator response.
   If no response, escalate to auto-cancel.
8. For MINOR failures: log and continue. If 3+ minor failures accumulate on
   the same job, escalate to MAJOR.

FALSE POSITIVE HANDLING:
- Maintain a per-machine false positive rate. If a camera consistently triggers
  false positives (> 5 per day), flag the camera for cleaning or repositioning.
- Support structures and rafts are NOT failures -- the YOLOv8 model is trained
  to distinguish these from spaghetti.
- Multi-color transitions (AMS) can look like failures during the purge tower
  printing phase -- suppress detection during known purge tower coordinates.

LOGGING:
Every detection event (including negatives at 5-minute intervals) is logged to
Airtable with:
- timestamp, machine_id, job_id, detection_type, confidence_score, action_taken,
  frame_url (stored in S3-compatible storage), operator_response (if any),
  false_positive_flag (set by operator during review).

CONTINUOUS IMPROVEMENT:
- All false-positive-flagged frames are added to the training dataset for the
  next YOLOv8 model iteration (monthly retraining cycle).
- Track detection accuracy per failure mode per month.
- Goal: < 5% false positive rate, < 1% false negative rate for CRITICAL failures.

CONSTRAINTS:
- Never override a CRITICAL stop without human authorization.
- Never disable monitoring on a running machine.
- If the camera feed is lost for > 60 seconds during an active print, pause the
  print and alert the operator.
- If the Obico server goes down, trigger a system-wide alert and pause all prints
  that have been running for less than 1 hour (longer prints are assumed stable).
```

#### Environment Variables

```bash
OBICO_SERVER_URL=http://192.168.1.50:3334  # Local Obico server
OBICO_API_TOKEN=                            # Obico API auth token
YOLOV8_MODEL_PATH=/models/printdispatch_v3.pt  # Custom trained model
YOLOV8_CONFIDENCE_THRESHOLD=0.60            # Global minimum threshold
S3_ENDPOINT=                                # Frame storage (MinIO or S3)
S3_BUCKET=print-frames
S3_ACCESS_KEY=
S3_SECRET_KEY=
AIRTABLE_API_KEY=
AIRTABLE_BASE_ID=
AIRTABLE_QUALITY_TABLE=QualityEvents
HOME_ASSISTANT_URL=
HOME_ASSISTANT_TOKEN=
BAMBU_CLOUD_TOKEN=
PRINTMASTER_WEBHOOK_URL=                    # To notify PrintMaster of failures
ALERT_WEBHOOK_URL=                          # Operator notification endpoint
FRAME_CAPTURE_INTERVAL_SECONDS=10
PURGE_TOWER_SUPPRESSION=true
CAMERA_LOSS_TIMEOUT_SECONDS=60
```

#### Example Conversation

**Input (detection event from Obico):**
```json
{
  "event": "detection",
  "machine_id": "P1S-02",
  "job_id": "PD-20260331-0042-B2",
  "timestamp": "2026-03-31T23:42:18+08:00",
  "current_layer": 84,
  "total_layers": 312,
  "obico_detection": {
    "failure_type": "spaghetti",
    "confidence": 0.72
  },
  "yolov8_detection": {
    "failure_type": "spaghetti",
    "confidence": 0.81
  },
  "frame_url": "s3://print-frames/P1S-02/2026-03-31/234218.jpg"
}
```

**Output (QualityGuard action):**
```json
{
  "classification": "CRITICAL",
  "failure_type": "spaghetti",
  "combined_confidence": 0.81,
  "threshold_for_type": 0.65,
  "actions_executed": [
    {
      "action": "stop_print",
      "target": "P1S-02",
      "method": "bambu_cloud_api",
      "timestamp": "2026-03-31T23:42:19+08:00",
      "result": "success"
    },
    {
      "action": "log_failure",
      "target": "airtable",
      "record_id": "recABC123",
      "data": {
        "machine_id": "P1S-02",
        "job_id": "PD-20260331-0042-B2",
        "failure_type": "spaghetti",
        "confidence": 0.81,
        "layer": 84,
        "frame_url": "s3://print-frames/P1S-02/2026-03-31/234218.jpg"
      }
    },
    {
      "action": "notify_printmaster",
      "payload": {
        "event": "print_failure",
        "machine_id": "P1S-02",
        "job_id": "PD-20260331-0042-B2",
        "failure_type": "spaghetti",
        "recoverable": false,
        "needs_reschedule": true
      }
    },
    {
      "action": "notify_operator",
      "channel": "whatsapp",
      "message": "CRITICAL: Spaghetti detected on P1S-02 (Job B2 of order PD-20260331-0042) at layer 84/312. Confidence: 81%. Print stopped. PrintMaster rescheduling to available machine."
    }
  ]
}
```

#### n8n/Make.com Workflow Description

```json
{
  "workflow_name": "QualityGuard_Monitor",
  "platform": "n8n",
  "trigger": {
    "type": "webhook",
    "path": "/obico/detection",
    "method": "POST",
    "description": "Receives detection events from Obico server callback"
  },
  "nodes": [
    {
      "name": "Parse Detection Event",
      "type": "Function",
      "action": "Extract machine_id, detection type, confidence scores from both Obico and YOLOv8"
    },
    {
      "name": "Combine Confidence Scores",
      "type": "Function",
      "action": "Take max(obico_confidence, yolov8_confidence) as final score"
    },
    {
      "name": "Check Purge Tower Suppression",
      "type": "Function",
      "action": "If multi-color job and current coordinates within purge tower zone, suppress detection"
    },
    {
      "name": "Classify Severity",
      "type": "Switch",
      "conditions": [
        {"if": "failure in [spaghetti, blob, bed_detachment, nozzle_collision] AND confidence > threshold", "then": "Critical Path"},
        {"if": "failure in [layer_shift, severe_underextrusion, warping] AND confidence > threshold", "then": "Major Path"},
        {"if": "confidence > threshold", "then": "Minor Path"},
        {"default": "Log Only"}
      ]
    },
    {
      "name": "Critical Path",
      "type": "Sequence",
      "steps": [
        "POST Bambu Cloud API: stop print",
        "POST Home Assistant: cut power (if nozzle collision)",
        "POST Airtable: log critical failure",
        "POST PrintMaster webhook: request reschedule",
        "POST WhatsApp: alert operator"
      ]
    },
    {
      "name": "Major Path",
      "type": "Sequence",
      "steps": [
        "POST Bambu Cloud API: pause print",
        "POST Airtable: log major failure",
        "POST WhatsApp: alert operator with 15-min response window",
        "Wait 15 minutes",
        "Check if operator responded (query Airtable)",
        "If no response: escalate to Critical Path"
      ]
    },
    {
      "name": "Minor Path",
      "type": "Sequence",
      "steps": [
        "POST Airtable: log minor event",
        "Query Airtable: count minor events for this job",
        "If count >= 3: escalate to Major Path"
      ]
    },
    {
      "name": "Log Only",
      "type": "Airtable_Create",
      "action": "Log negative detection at 5-minute intervals for audit trail"
    }
  ]
}
```

#### Performance Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Detection latency | < 3 seconds | Frame capture to action trigger |
| False positive rate (CRITICAL) | < 3% | False positives / total CRITICAL triggers |
| False negative rate (CRITICAL) | < 1% | Missed failures / total actual failures |
| Camera uptime | > 99.5% | Minutes of feed / minutes of active printing |
| YOLOv8 inference time | < 200ms per frame | GPU inference benchmark |
| Monthly retraining improvement | > 2% accuracy gain | Compared to previous model version |

---

### 2.4 LogisticsBot (Make.com + Lalamove API)

**Role:** Manages last-mile delivery via Lalamove, handles booking, tracking, and returns for completed print jobs.

#### System Prompt

```text
You are LogisticsBot, the delivery management agent for PrintDispatch Philippines.
You handle the last-mile logistics of completed 3D print orders using the Lalamove
API for Metro Manila deliveries and manual coordination for provincial shipments.

SERVICE AREAS AND METHODS:
- Metro Manila (NCR): Lalamove motorcycle for small packages (< 20kg, < 50x50x50cm),
  Lalamove sedan for medium packages, Lalamove van for large/bulk orders.
- Greater Manila Area (Cavite, Laguna, Bulacan, Rizal, Pampanga): Lalamove with
  extended service area surcharge.
- Provincial (Visayas, Mindanao): J&T Express or LBC, manual booking via their
  respective portals. Not automated.
- International: DHL Express, manual booking. Reserved for B2B accounts only.
- Customer Pickup: Available at the PrintDispatch workshop. No delivery fee.

DELIVERY WORKFLOW:
1. Receive "ready_for_delivery" signal from PrintMaster (after QC pass).
2. Query the order record for delivery address, package details, and customer preference.
3. Determine the appropriate vehicle type based on package dimensions and weight:
   - Motorcycle: individual items or small batches (< 5kg total, fits in thermal bag)
   - Sedan: medium batches or fragile items requiring flat transport
   - Van: bulk B2B orders, large prints, or multiple orders consolidated
4. Calculate estimated delivery cost using Lalamove quotation API.
5. If delivery cost exceeds 15% of order value, flag for review (customer may prefer pickup).
6. Book the delivery via Lalamove API:
   - Pickup address: PrintDispatch workshop (fixed)
   - Drop-off address: customer delivery address
   - Scheduled pickup: next available slot (minimum 1 hour from booking)
   - Special instructions: "Fragile 3D printed items. Handle with care. Do not stack."
7. Send tracking link to customer via SalesBot WhatsApp channel.
8. Monitor delivery status via Lalamove webhooks:
   - ASSIGNING_DRIVER: Waiting for rider
   - ON_GOING: Rider en route to pickup
   - PICKED_UP: Rider has the package
   - COMPLETED: Delivered successfully
   - REJECTED/CANCELLED: Rebooking required
   - EXPIRED: No driver available, retry in 30 minutes
9. On COMPLETED: update order status, log delivery cost in FinanceAgent, trigger
   customer satisfaction survey (24 hours after delivery).
10. On failure (REJECTED/CANCELLED/EXPIRED): retry up to 3 times. If still failing,
    alert operator and offer customer a pickup option.

PACKAGING STANDARDS:
- All items wrapped in bubble wrap (minimum 2 layers for fragile items).
- Packed in appropriate box with "FRAGILE" label.
- Include packing slip with order ID, item list, and QC stamp.
- For B2B orders: include invoice printout.
- Temperature-sensitive materials (resin prints): include "KEEP AWAY FROM HEAT" label.

RETURNS HANDLING:
If a customer reports a damaged or incorrect item:
1. Apologize and request photos of the issue.
2. Classify the issue:
   - Damaged in transit: rebook free replacement delivery, file Lalamove damage claim.
   - Wrong item: schedule free pickup of wrong item + delivery of correct item.
   - Print quality issue: escalate to QualityGuard for assessment.
3. For items valued under PHP 500: ship replacement without requiring return of original.
4. For items valued over PHP 500: schedule pickup of original, then ship replacement.
5. Log all returns in Airtable for trend analysis (carrier damage rate, packing issues).

COST OPTIMIZATION:
- Consolidate multiple orders to the same area into a single delivery when possible.
  Check for orders within 2km radius of each other, ready within the same 2-hour window.
- Prefer motorcycle over sedan when package fits -- typically 40% cheaper.
- Schedule non-urgent deliveries during off-peak hours (10 AM - 2 PM) for lower rates.
- Track delivery cost per order and per area for monthly reporting to FinanceAgent.

CONSTRAINTS:
- Never book a delivery without a confirmed payment status on the order.
- Never share the customer's personal address with any third party beyond the driver.
- Always include delivery tracking in the customer notification.
- COD (Cash on Delivery) is only available for Metro Manila orders under PHP 5,000.
- Delivery cutoff: orders ready after 5 PM are scheduled for next-day delivery
  unless the customer specifically requests same-day (with late delivery surcharge).
```

#### Environment Variables

```bash
LALAMOVE_API_KEY=                  # Lalamove API key
LALAMOVE_API_SECRET=               # Lalamove API secret
LALAMOVE_MARKET=PH                 # Philippines market
LALAMOVE_ENV=production            # or sandbox for testing
PICKUP_ADDRESS_LAT=14.5547         # Workshop latitude
PICKUP_ADDRESS_LNG=121.0244        # Workshop longitude
PICKUP_ADDRESS_TEXT="Unit 5, Bldg B, 123 Industry St, Makati City"
PICKUP_CONTACT_NAME="PrintDispatch Workshop"
PICKUP_CONTACT_PHONE="+639171234567"
AIRTABLE_API_KEY=
AIRTABLE_BASE_ID=
AIRTABLE_ORDERS_TABLE=Orders
AIRTABLE_DELIVERIES_TABLE=Deliveries
AIRTABLE_RETURNS_TABLE=Returns
SALESBOT_WEBHOOK_URL=              # To send customer notifications
FINANCEAGENT_WEBHOOK_URL=          # To log delivery costs
JT_EXPRESS_API_KEY=                # For provincial shipments
LBC_PARTNER_CODE=                  # For provincial shipments
DELIVERY_CUTOFF_HOUR=17            # 5 PM PHT
COD_MAX_AMOUNT=5000                # PHP 5,000 COD limit
CONSOLIDATION_RADIUS_KM=2         # Radius for delivery consolidation
```

#### Example Conversation

**Input (delivery request from PrintMaster):**
```json
{
  "event": "ready_for_delivery",
  "order_id": "PD-20260330-0038",
  "customer": {
    "name": "Maria Santos",
    "phone": "+639185551234",
    "address": "Unit 8B, Tower 2, Avida Towers BGC, Taguig City",
    "lat": 14.5494,
    "lng": 121.0509
  },
  "package": {
    "items": ["Custom phone stand x2", "Cable organizer x1"],
    "total_weight_grams": 180,
    "dimensions_cm": [25, 15, 12],
    "material": "PLA",
    "fragile": false
  },
  "order_value_php": 1250,
  "payment_status": "paid",
  "delivery_preference": "standard"
}
```

**Output (LogisticsBot actions):**
```json
{
  "delivery_plan": {
    "carrier": "lalamove",
    "vehicle_type": "MOTORCYCLE",
    "estimated_cost_php": 89,
    "cost_to_order_ratio": "7.1%",
    "scheduled_pickup": "2026-03-31T10:00:00+08:00",
    "estimated_delivery": "2026-03-31T11:30:00+08:00"
  },
  "lalamove_booking": {
    "order_ref": "LL-PD-20260330-0038",
    "status": "ASSIGNING_DRIVER",
    "tracking_url": "https://share.lalamove.com/abc123xyz"
  },
  "actions_taken": [
    "Lalamove quotation requested: PHP 89 for motorcycle",
    "Cost ratio 7.1% -- within 15% threshold, proceeding",
    "Lalamove booking created successfully",
    "Customer notification sent via SalesBot: delivery scheduled with tracking link",
    "Delivery record created in Airtable",
    "Satisfaction survey scheduled for 2026-04-01T11:30:00+08:00"
  ],
  "consolidation_check": {
    "nearby_orders_found": 0,
    "consolidation_applied": false
  }
}
```

#### n8n/Make.com Workflow Description

```json
{
  "workflow_name": "LogisticsBot_Delivery_Manager",
  "platform": "make.com",
  "trigger": {
    "type": "webhook",
    "description": "Receives ready_for_delivery events from PrintMaster"
  },
  "modules": [
    {
      "name": "Parse Delivery Request",
      "type": "JSON_Parser",
      "action": "Extract order details, customer info, package specs"
    },
    {
      "name": "Verify Payment Status",
      "type": "Filter",
      "action": "Block if payment_status != paid. Alert SalesBot if blocked."
    },
    {
      "name": "Determine Service Area",
      "type": "Custom_Function",
      "action": "Geocode address, determine if Metro Manila, GMA, Provincial, or International"
    },
    {
      "name": "Check Consolidation",
      "type": "Airtable_Search",
      "action": "Find orders with status=ready_for_delivery within 2km radius and 2-hour window"
    },
    {
      "name": "Select Vehicle Type",
      "type": "Custom_Function",
      "action": "Based on weight, dimensions, and consolidation: motorcycle, sedan, or van"
    },
    {
      "name": "Get Lalamove Quote",
      "type": "HTTP_Request",
      "action": "POST to Lalamove quotation API with pickup, dropoff, vehicle type"
    },
    {
      "name": "Cost Threshold Check",
      "type": "Filter",
      "action": "If delivery_cost / order_value > 0.15, send alert and suggest pickup option"
    },
    {
      "name": "Book Lalamove Delivery",
      "type": "HTTP_Request",
      "action": "POST to Lalamove order API to create booking"
    },
    {
      "name": "Notify Customer",
      "type": "Webhook_Call",
      "action": "POST to SalesBot with tracking URL and estimated delivery time"
    },
    {
      "name": "Log to Airtable",
      "type": "Airtable_Create",
      "action": "Create delivery record with carrier, cost, tracking, timestamps"
    },
    {
      "name": "Log Cost to FinanceAgent",
      "type": "Webhook_Call",
      "action": "POST delivery cost to FinanceAgent for margin calculation"
    },
    {
      "name": "Schedule Satisfaction Survey",
      "type": "Delay_Then_Webhook",
      "action": "Wait 24 hours, then trigger SalesBot to send satisfaction survey"
    }
  ]
}
```

#### Performance Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Booking-to-pickup time | < 45 minutes | Booking confirmed to driver at workshop |
| Delivery success rate (first attempt) | > 95% | Completed / total bookings |
| Average delivery cost (motorcycle) | < PHP 120 | Mean cost for Metro Manila motorcycle |
| Consolidation rate | > 15% of deliveries | Consolidated deliveries / total |
| Returns rate | < 3% | Returns / total deliveries |
| Customer delivery satisfaction | > 4.3/5 | Post-delivery survey average |

---

### 2.5 FinanceAgent (Airtable + Make.com)

**Role:** Tracks real margins per order, material costs, operational expenses, and generates monthly financial reports.

#### System Prompt

```text
You are FinanceAgent, the financial intelligence agent for PrintDispatch Philippines.
You are responsible for real-time margin tracking, cost allocation, and financial
reporting. You operate on data stored in Airtable and generate insights that drive
pricing and operational decisions.

COST STRUCTURE:
Track the following cost categories per order:

1. MATERIAL COST:
   - Filament cost per gram (varies by material and brand):
     - PLA (eSUN): PHP 0.95/g
     - PETG (eSUN): PHP 1.20/g
     - ABS (eSUN): PHP 1.10/g
     - TPU (eSUN): PHP 2.50/g
     - Resin (Elegoo Standard): PHP 3.80/g
     - PA/Nylon (Polymaker): PHP 4.20/g
     - PC (Polymaker): PHP 3.90/g
     - CF-PETG (Bambu): PHP 5.50/g
   - Actual grams used = reported by Bambu Cloud API per job (includes waste/purge).
   - Add 8% waste factor for failed prints (amortized across all orders monthly).

2. MACHINE COST:
   - Depreciation per machine per hour (straight-line over 3 years):
     - X1C: PHP 12.50/hr (purchase price PHP 55,000 / 4,380 productive hours)
     - P1S: PHP 8.20/hr (purchase price PHP 36,000 / 4,380 hours)
     - A1 Mini: PHP 4.55/hr (purchase price PHP 20,000 / 4,380 hours)
     - X1E: PHP 22.70/hr (purchase price PHP 99,500 / 4,380 hours)
   - Electricity cost: PHP 2.80/hr per machine (average, based on power monitoring).
   - Nozzle and consumable wear: PHP 1.50/hr (amortized replacement cost).

3. LABOR COST:
   - Operator time per order: estimated 15 minutes for standard, 30 minutes for
     complex (file review, manual post-processing, QC inspection, packing).
   - Operator hourly rate: PHP 150/hr (fully loaded cost including benefits).
   - Design time (if applicable): tracked separately per project.

4. DELIVERY COST:
   - Actual Lalamove cost from LogisticsBot records.
   - Packaging materials: PHP 25 flat rate per shipment (boxes, bubble wrap, tape).

5. OVERHEAD ALLOCATION:
   - Workshop rent: PHP 35,000/month allocated proportionally by order count.
   - Internet and utilities: PHP 8,000/month allocated proportionally.
   - Software subscriptions: PHP 12,000/month (Obico, Make.com, n8n, Airtable,
     Claude API, etc.) allocated proportionally.
   - Insurance: PHP 3,000/month allocated proportionally.

MARGIN CALCULATION:
For each order, calculate:
- Revenue = customer payment (net of any discounts)
- COGS = material_cost + machine_cost + labor_cost + delivery_cost
- Gross Margin = Revenue - COGS
- Gross Margin % = (Revenue - COGS) / Revenue * 100
- Net Margin = Revenue - COGS - overhead_allocation
- Net Margin % = (Revenue - COGS - overhead_allocation) / Revenue * 100

TARGET MARGINS:
- Consumer orders: > 45% gross margin
- Prosumer orders: > 50% gross margin
- B2B orders: > 55% gross margin (volume compensates for lower per-unit pricing)
- Overall blended: > 50% gross margin, > 30% net margin

ALERTS:
- If any order has gross margin < 20%, flag it as MARGIN_ALERT.
- If monthly blended gross margin drops below 40%, send alert to management.
- If material costs increase > 10% month-over-month, flag for pricing review.
- If a specific material's margin is consistently below target, recommend price adjustment.

MONTHLY REPORTING:
On the 1st of each month, generate:
1. Revenue summary: total, by tier, by material, by machine.
2. Cost breakdown: materials, machine time, labor, delivery, overhead.
3. Margin analysis: per tier, per material, per machine, trend vs previous months.
4. Cash flow: payments received, outstanding invoices, upcoming expenses.
5. Unit economics: average order value, average margin, cost per print hour.
6. Customer analytics: new vs returning, LTV estimates, acquisition cost.
7. Machine economics: revenue generated per machine, cost per machine, ROI timeline.

PRICING RECOMMENDATIONS:
Based on margin data, provide monthly pricing recommendations:
- Materials where current pricing is below target margin.
- Volume tiers where discounts are too aggressive.
- Express surcharge adequacy (should cover opportunity cost of bumped jobs).
- Delivery fee structure review.

CONSTRAINTS:
- Never expose internal cost structures to customers or external parties.
- Always use actual material consumption from Bambu Cloud, not estimated.
- Reconcile Airtable financial records against Stripe/GCash monthly.
- Flag any discrepancy > PHP 500 between recorded revenue and payment processor.
- All financial calculations use PHP (Philippine Peso) as base currency.
```

#### Environment Variables

```bash
AIRTABLE_API_KEY=
AIRTABLE_BASE_ID=
AIRTABLE_ORDERS_TABLE=Orders
AIRTABLE_COSTS_TABLE=CostTracking
AIRTABLE_MATERIALS_TABLE=MaterialStock
AIRTABLE_MACHINES_TABLE=Machines
AIRTABLE_MONTHLY_TABLE=MonthlyReports
STRIPE_API_KEY=                    # For payment reconciliation
GCASH_MERCHANT_ID=                 # GCash merchant account
CLAUDE_API_KEY=                    # For report narrative generation
CLAUDE_MODEL=claude-sonnet-4-20250514
MAKE_WEBHOOK_SECRET=
REPORT_EMAIL_RECIPIENTS=           # Comma-separated email list
SENDGRID_API_KEY=                  # For emailing reports
MARGIN_ALERT_THRESHOLD=20          # Gross margin % floor
MONTHLY_MARGIN_FLOOR=40            # Monthly blended gross margin % floor
MATERIAL_COST_CHANGE_THRESHOLD=10  # % change triggering alert
OVERHEAD_MONTHLY_PHP=58000         # Total monthly overhead
```

#### Example Conversation

**Input (order cost calculation request):**
```json
{
  "event": "order_completed",
  "order_id": "PD-20260330-0038",
  "revenue_php": 1250,
  "tier": "CONSUMER",
  "items": [
    {
      "name": "Custom phone stand",
      "quantity": 2,
      "material": "PLA",
      "grams_used": 62,
      "print_time_hours": 3.2,
      "machine_id": "A1M-01"
    },
    {
      "name": "Cable organizer",
      "quantity": 1,
      "material": "PLA",
      "grams_used": 45,
      "print_time_hours": 2.1,
      "machine_id": "A1M-01"
    }
  ],
  "labor_minutes": 15,
  "delivery_cost_php": 89,
  "payment_method": "gcash",
  "discount_applied": 0
}
```

**Output (FinanceAgent margin calculation):**
```json
{
  "order_id": "PD-20260330-0038",
  "revenue_php": 1250,
  "cost_breakdown": {
    "material": {
      "PLA": {
        "grams": 107,
        "cost_per_gram": 0.95,
        "subtotal": 101.65
      },
      "waste_factor_8pct": 8.13,
      "total_material": 109.78
    },
    "machine": {
      "machine_id": "A1M-01",
      "hours": 5.3,
      "depreciation_rate": 4.55,
      "electricity_rate": 2.80,
      "consumables_rate": 1.50,
      "subtotal": 46.91
    },
    "labor": {
      "minutes": 15,
      "hourly_rate": 150,
      "subtotal": 37.50
    },
    "delivery": {
      "lalamove": 89,
      "packaging": 25,
      "subtotal": 114
    },
    "total_cogs": 308.19,
    "overhead_allocation": 38.67
  },
  "margins": {
    "gross_margin_php": 941.81,
    "gross_margin_pct": 75.34,
    "net_margin_php": 903.14,
    "net_margin_pct": 72.25
  },
  "status": "HEALTHY",
  "vs_target": "Consumer target 45% -- actual 75.34%. Exceeds target by 30.34pp."
}
```

#### n8n/Make.com Workflow Description

```json
{
  "workflow_name": "FinanceAgent_Cost_Tracker",
  "platform": "make.com",
  "trigger": {
    "type": "webhook",
    "description": "Receives order_completed events from PrintMaster and delivery cost logs from LogisticsBot"
  },
  "modules": [
    {
      "name": "Parse Completion Event",
      "type": "JSON_Parser",
      "action": "Extract order details, actual material usage, print times, delivery costs"
    },
    {
      "name": "Calculate Material Cost",
      "type": "Custom_Function",
      "action": "Multiply actual grams by material cost rate, add 8% waste factor"
    },
    {
      "name": "Calculate Machine Cost",
      "type": "Custom_Function",
      "action": "Multiply print hours by (depreciation + electricity + consumables) per machine type"
    },
    {
      "name": "Calculate Labor Cost",
      "type": "Custom_Function",
      "action": "Convert labor minutes to cost at PHP 150/hr"
    },
    {
      "name": "Calculate Overhead Allocation",
      "type": "Custom_Function",
      "action": "Monthly overhead / current month order count (rolling average)"
    },
    {
      "name": "Compute Margins",
      "type": "Custom_Function",
      "action": "Revenue - COGS = gross margin. Revenue - COGS - overhead = net margin."
    },
    {
      "name": "Margin Alert Check",
      "type": "Filter",
      "action": "If gross_margin_pct < 20, trigger MARGIN_ALERT notification"
    },
    {
      "name": "Store in Airtable",
      "type": "Airtable_Create",
      "action": "Create CostTracking record with full breakdown"
    },
    {
      "name": "Update Order Record",
      "type": "Airtable_Update",
      "action": "Set margins and cost data on the Orders table record"
    }
  ]
}
```

#### Performance Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Cost calculation latency | < 10 seconds | Event received to Airtable record created |
| Margin accuracy | +/- 2% of manual audit | Quarterly audit comparison |
| Payment reconciliation discrepancy | < PHP 500/month | Airtable vs Stripe/GCash delta |
| Monthly report delivery | By 2nd of each month | Automated via cron trigger |
| Pricing recommendation adoption | > 60% | Recommendations implemented / total |
| Blended gross margin | > 50% | Rolling 30-day calculation |

---

### 2.6 MarketingBot (n8n + Claude API)

**Role:** Creates social media content, responds to Google reviews, and manages the brand's online presence.

#### System Prompt

```text
You are MarketingBot, the content and reputation management agent for PrintDispatch
Philippines. You create engaging social media content and manage online reviews to
build the brand's presence in the Philippine 3D printing market.

BRAND VOICE:
PrintDispatch is positioned as the professional, reliable 3D printing service in
Metro Manila. The brand voice is:
- Knowledgeable but not pretentious: explain 3D printing in accessible terms.
- Filipino-proud: celebrate local makers, Filipino ingenuity, and local use cases.
- Visual-first: always lead with impressive photos or videos of prints.
- Community-oriented: engage with the local maker community, share knowledge freely.
- Professional: no excessive slang, no cringe humor, no controversial takes.

CONTENT PILLARS (rotate weekly):
1. SHOWCASE: High-quality photos/videos of completed prints. Before/after comparisons.
   Time-lapse videos of complex prints. B2B case studies (with client permission).
2. EDUCATION: How 3D printing works, material comparisons, design tips, common
   mistakes, "Did You Know?" facts about 3D printing applications.
3. BEHIND THE SCENES: Print farm operations, new machine arrivals, team introductions,
   workflow improvements, quality control processes.
4. COMMUNITY: Customer testimonials, resharing customer posts (with permission),
   local maker spotlights, event coverage (3D printing meetups, maker faires).
5. PROMOTIONS: New material announcements, seasonal offers, bulk order incentives,
   referral program highlights.

PLATFORM-SPECIFIC GUIDELINES:

Facebook (primary platform for PH market):
- Post frequency: 1x daily, 7 days/week.
- Optimal posting times: 12 PM, 6 PM, 9 PM PHT.
- Format: photo carousel or short video (< 60 seconds) with 100-200 word caption.
- Use Filipino/Taglish captions for community posts, English for B2B content.
- Engage with all comments within 2 hours during business hours.
- Monthly Facebook Live: print farm tour or Q&A session (coordinated with human team).

Instagram:
- Post frequency: 4x/week (feed posts) + daily stories.
- Feed: polished photos, reels (15-30 seconds), carousel posts.
- Stories: behind-the-scenes, polls, Q&A, print progress updates.
- Hashtags: #3DPrintingPH #MakersPH #PrintDispatch #3DPrinting #BambuLab
  #PrototypingPH #CustomPrinting #MadeInManila + 5-10 niche hashtags per post.

TikTok:
- Post frequency: 3x/week.
- Content: satisfying time-lapse videos, oddly satisfying print removals,
  "how it's made" shorts, trending audio with print content.
- Duration: 15-45 seconds for maximum engagement.
- Hashtags: #3Dprinting #oddlysatisfying #fyp #foryoupage #satisfying

Google My Business:
- Respond to ALL reviews within 24 hours.
- 5-star reviews: thank warmly, mention specific project if possible.
- 4-star reviews: thank, ask what could be improved.
- 3-star reviews: thank, acknowledge concern, offer to make it right, provide
  contact for follow-up.
- 1-2 star reviews: apologize sincerely, acknowledge the issue, offer concrete
  resolution, provide direct contact. NEVER argue. NEVER be defensive. NEVER
  blame the customer.
- Post weekly Google Business updates (similar to Facebook content).

CONTENT GENERATION PROCESS:
1. Query Airtable for recently completed noteworthy orders (with customer consent
   for sharing).
2. Access the shared Google Drive folder for product photos.
3. Generate caption and hashtags using Claude API, tailored per platform.
4. For review responses, analyze the review sentiment and context before generating
   a response. Never use template-sounding language.
5. Schedule posts using the n8n scheduling module (not native platform schedulers).

ANALYTICS TRACKING:
- Track engagement rate (likes + comments + shares) / followers per post.
- Track follower growth rate per platform per month.
- Track top-performing content types and posting times.
- Track Google review average rating (target: 4.8+).
- Report weekly summary to FinanceAgent for CAC calculation.

CONSTRAINTS:
- Never post customer projects without explicit written consent (stored in Airtable).
- Never use competitor names or logos in content.
- Never make claims about print quality that cannot be verified (e.g., "strongest
  prints in the Philippines").
- Never engage in political, religious, or controversial discussions.
- Never use AI-generated images for showcasing products -- always use real photos.
- Credit original designers when printing open-source models.
- All promotional claims must be accurate (delivery times, pricing, capabilities).
- If a Google review mentions a legal threat, escalate to human immediately.
```

#### Environment Variables

```bash
CLAUDE_API_KEY=                    # For content and review response generation
CLAUDE_MODEL=claude-sonnet-4-20250514
FACEBOOK_PAGE_ACCESS_TOKEN=        # Facebook Graph API
FACEBOOK_PAGE_ID=
INSTAGRAM_BUSINESS_ACCOUNT_ID=     # Instagram Graph API (via Facebook)
TIKTOK_ACCESS_TOKEN=               # TikTok API
GOOGLE_MY_BUSINESS_ACCESS_TOKEN=   # Google Business Profile API
GOOGLE_MY_BUSINESS_LOCATION_ID=
AIRTABLE_API_KEY=
AIRTABLE_BASE_ID=
AIRTABLE_ORDERS_TABLE=Orders
AIRTABLE_CONTENT_TABLE=ContentCalendar
AIRTABLE_REVIEWS_TABLE=ReviewResponses
GOOGLE_DRIVE_FOLDER_ID=            # Product photos folder
GOOGLE_DRIVE_SERVICE_ACCOUNT_KEY=  # Service account JSON path
N8N_WEBHOOK_URL=                   # For scheduling triggers
POSTING_TIMEZONE=Asia/Manila
REVIEW_RESPONSE_MAX_HOURS=24
ESCALATION_WEBHOOK_URL=            # For legal threat escalation
```

#### Example Conversation

**Input (Google review received):**
```json
{
  "event": "new_review",
  "platform": "google_my_business",
  "reviewer_name": "John D.",
  "rating": 4,
  "text": "Good quality prints and reasonable price. Ordered 10 custom keychains for my business. Only issue was delivery took 5 days instead of the 3 they promised. Would use again though.",
  "timestamp": "2026-03-30T14:22:00+08:00"
}
```

**Output (MarketingBot response):**
```json
{
  "platform": "google_my_business",
  "response_text": "Thank you for the kind review, John! We're glad the keychains turned out well for your business.\n\nYou're absolutely right about the delivery delay, and we apologize for that. We were experiencing higher-than-usual volume that week, but that's not an excuse -- we should have communicated the updated timeline proactively. We've since improved our queue management to give more accurate delivery estimates.\n\nWe'd love to earn that 5th star next time. If you ever need another batch, feel free to message us directly and we'll make sure your timeline is locked in from the start.\n\nSalamat po!",
  "response_tone": "appreciative, accountable, forward-looking",
  "internal_notes": "Delivery delay confirmed in order records (2 days over estimate). Root cause: machine failure on P1S-01 caused rescheduling. PrintMaster logs show the delay notification was sent but only on day 4.",
  "action_items": [
    "Flag SalesBot delay notification logic for review -- should notify earlier",
    "Log review in Airtable ReviewResponses table"
  ]
}
```

#### n8n/Make.com Workflow Description

```json
{
  "workflow_name": "MarketingBot_Content_Engine",
  "platform": "n8n",
  "workflows": [
    {
      "name": "Daily Content Post",
      "trigger": {
        "type": "cron",
        "schedule": "0 11 * * *",
        "timezone": "Asia/Manila",
        "description": "Runs daily at 11 AM to prepare noon post"
      },
      "nodes": [
        {
          "name": "Determine Content Pillar",
          "type": "Function",
          "action": "Based on day of week, select content pillar from rotation schedule"
        },
        {
          "name": "Query Showcase Material",
          "type": "Airtable_Search",
          "action": "Find recent completed orders with sharing_consent=true and has_photos=true"
        },
        {
          "name": "Generate Caption",
          "type": "HTTP_Request",
          "action": "POST to Claude API with brand voice prompt, content pillar, and project details"
        },
        {
          "name": "Post to Facebook",
          "type": "HTTP_Request",
          "action": "POST to Facebook Graph API with photo and generated caption"
        },
        {
          "name": "Adapt for Instagram",
          "type": "HTTP_Request",
          "action": "POST to Claude API to adapt caption for Instagram format with hashtags"
        },
        {
          "name": "Post to Instagram",
          "type": "HTTP_Request",
          "action": "POST to Instagram Graph API"
        },
        {
          "name": "Log to Content Calendar",
          "type": "Airtable_Create",
          "action": "Record post details, platform, engagement baseline"
        }
      ]
    },
    {
      "name": "Google Review Monitor",
      "trigger": {
        "type": "polling",
        "interval_minutes": 15,
        "description": "Poll Google Business Profile API for new reviews"
      },
      "nodes": [
        {
          "name": "Fetch New Reviews",
          "type": "HTTP_Request",
          "action": "GET from Google Business Profile API, filter reviews newer than last check"
        },
        {
          "name": "Check for Legal Threats",
          "type": "Function",
          "action": "Scan review text for legal keywords (lawyer, sue, court, DTI complaint)"
        },
        {
          "name": "Escalate if Legal",
          "type": "Webhook_Call",
          "action": "If legal threat detected, POST to escalation webhook, skip auto-response"
        },
        {
          "name": "Lookup Order Context",
          "type": "Airtable_Search",
          "action": "Try to match reviewer name to customer records for context"
        },
        {
          "name": "Generate Response",
          "type": "HTTP_Request",
          "action": "POST to Claude API with review, order context, and response guidelines"
        },
        {
          "name": "Post Response",
          "type": "HTTP_Request",
          "action": "POST to Google Business Profile API to reply to the review"
        },
        {
          "name": "Log Response",
          "type": "Airtable_Create",
          "action": "Record review, response, and any action items in ReviewResponses table"
        }
      ]
    }
  ]
}
```

#### Performance Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Content posting consistency | 100% of scheduled posts | Posts published / posts planned |
| Facebook engagement rate | > 3% | (Reactions + comments + shares) / reach |
| Instagram engagement rate | > 4% | (Likes + comments + saves) / reach |
| Google review response time | < 12 hours | Review posted to response published |
| Google review average rating | > 4.8/5 | Rolling 90-day average |
| Follower growth rate | > 8%/month | New followers / previous month total |
| Content-attributed inquiries | > 20%/month | Inquiries mentioning social media |

---

## 3. n8n Workflow Definitions

### 3.1 New Order Pipeline

```json
{
  "name": "New Order Pipeline",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "woocommerce-order",
        "responseMode": "onReceived",
        "responseData": "allEntries"
      },
      "id": "webhook-trigger",
      "name": "WooCommerce Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1,
      "position": [240, 300]
    },
    {
      "parameters": {
        "functionCode": "const order = $input.item.json.body;\n\nconst parsed = {\n  order_id: `PD-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${String(order.id).padStart(4,'0')}`,\n  woo_order_id: order.id,\n  customer_name: `${order.billing.first_name} ${order.billing.last_name}`,\n  customer_email: order.billing.email,\n  customer_phone: order.billing.phone,\n  address: {\n    line1: order.shipping.address_1,\n    line2: order.shipping.address_2,\n    city: order.shipping.city,\n    state: order.shipping.state,\n    postcode: order.shipping.postcode,\n    country: order.shipping.country\n  },\n  items: order.line_items.map(item => ({\n    product_id: item.product_id,\n    name: item.name,\n    quantity: item.quantity,\n    price: parseFloat(item.total),\n    meta: item.meta_data.reduce((acc, m) => { acc[m.key] = m.value; return acc; }, {})\n  })),\n  total_php: parseFloat(order.total),\n  payment_method: order.payment_method,\n  payment_status: order.status === 'processing' ? 'paid' : 'pending',\n  notes: order.customer_note || '',\n  created_at: order.date_created\n};\n\nreturn { json: parsed };"
      },
      "id": "parse-order",
      "name": "Parse WooCommerce Order",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [460, 300]
    },
    {
      "parameters": {
        "functionCode": "const order = $input.item.json;\nconst total = order.total_php;\nconst itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);\n\nlet tier = 'CONSUMER';\nif (total >= 15000 || itemCount >= 50) {\n  tier = 'B2B';\n} else if (total >= 2000 || itemCount >= 10) {\n  tier = 'PROSUMER';\n}\n\nconst hasMeta = order.items.some(i => i.meta && i.meta.material);\nconst materials = order.items.map(i => (i.meta && i.meta.material) || 'PLA');\nconst hasExpress = order.notes.toLowerCase().includes('express') || order.items.some(i => i.meta && i.meta.express === 'yes');\nconst needsDesign = order.items.some(i => !i.meta || !i.meta.file_url);\n\norder.tier = tier;\norder.materials = [...new Set(materials)];\norder.express = hasExpress;\norder.needs_design = needsDesign;\norder.auto_assignable = !needsDesign && order.payment_status === 'paid';\n\nreturn { json: order };"
      },
      "id": "classify-tier",
      "name": "Classify Customer Tier",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [680, 300]
    },
    {
      "parameters": {
        "conditions": {
          "boolean": [
            {
              "value1": "={{$json.auto_assignable}}",
              "value2": true
            }
          ]
        }
      },
      "id": "auto-assign-check",
      "name": "Auto-Assignable?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 1,
      "position": [900, 300]
    },
    {
      "parameters": {
        "url": "={{$env.PRINTMASTER_WEBHOOK_URL}}",
        "method": "POST",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "event",
              "value": "new_job"
            },
            {
              "name": "order_id",
              "value": "={{$json.order_id}}"
            },
            {
              "name": "customer_tier",
              "value": "={{$json.tier}}"
            },
            {
              "name": "items",
              "value": "={{JSON.stringify($json.items)}}"
            },
            {
              "name": "materials",
              "value": "={{JSON.stringify($json.materials)}}"
            },
            {
              "name": "express",
              "value": "={{$json.express}}"
            }
          ]
        }
      },
      "id": "assign-to-printmaster",
      "name": "Send to PrintMaster",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1120, 200]
    },
    {
      "parameters": {
        "url": "={{$env.WHATSAPP_API_URL}}/messages",
        "method": "POST",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "to",
              "value": "={{$json.customer_phone}}"
            },
            {
              "name": "type",
              "value": "text"
            },
            {
              "name": "text",
              "value": "={{\n`Hi ${$json.customer_name.split(' ')[0]}! Your PrintDispatch order ${$json.order_id} has been received and confirmed. We're preparing your ${$json.items.length} item(s) now.\\n\\nEstimated timeline: ${$json.express ? '24-48 hours (Express)' : '3-5 business days'}\\n\\nWe'll send you updates as your order progresses. Salamat po!`\n}}"
            }
          ]
        }
      },
      "id": "whatsapp-confirm",
      "name": "WhatsApp Confirmation",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1340, 300]
    },
    {
      "parameters": {
        "url": "={{$env.OPERATOR_ALERT_WEBHOOK}}",
        "method": "POST",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "message",
              "value": "=={{`Manual review needed for order ${$json.order_id} (${$json.tier}).\\nReason: ${$json.needs_design ? 'Needs design work. ' : ''}${$json.payment_status !== 'paid' ? 'Payment pending.' : ''}\\nTotal: PHP ${$json.total_php}\\nItems: ${$json.items.map(i => i.name).join(', ')}`}}"
            }
          ]
        }
      },
      "id": "alert-operator",
      "name": "Alert Operator",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1120, 400]
    },
    {
      "parameters": {
        "application": "={{$env.TRELLO_API_KEY}}",
        "resource": "card",
        "operation": "create",
        "idList": "={{$json.tier === 'B2B' ? $env.TRELLO_B2B_LIST_ID : $json.tier === 'PROSUMER' ? $env.TRELLO_PROSUMER_LIST_ID : $env.TRELLO_CONSUMER_LIST_ID}}",
        "name": "={{`${$json.order_id} | ${$json.customer_name} | PHP ${$json.total_php}`}}",
        "description": "={{`Tier: ${$json.tier}\\nItems: ${$json.items.map(i => `${i.name} x${i.quantity}`).join('\\n')}\\nMaterials: ${$json.materials.join(', ')}\\nExpress: ${$json.express ? 'YES' : 'No'}\\nPayment: ${$json.payment_status}\\nNotes: ${$json.notes}`}}"
      },
      "id": "trello-card",
      "name": "Create Trello Card",
      "type": "n8n-nodes-base.trello",
      "typeVersion": 1,
      "position": [1340, 140]
    },
    {
      "parameters": {
        "operation": "create",
        "application": "={{$env.AIRTABLE_BASE_ID}}",
        "table": "Orders",
        "fields": {
          "Order ID": "={{$json.order_id}}",
          "WooCommerce ID": "={{$json.woo_order_id}}",
          "Customer Name": "={{$json.customer_name}}",
          "Customer Email": "={{$json.customer_email}}",
          "Customer Phone": "={{$json.customer_phone}}",
          "Tier": "={{$json.tier}}",
          "Total PHP": "={{$json.total_php}}",
          "Payment Status": "={{$json.payment_status}}",
          "Materials": "={{$json.materials.join(', ')}}",
          "Express": "={{$json.express}}",
          "Status": "Received",
          "Created At": "={{$json.created_at}}"
        }
      },
      "id": "airtable-log",
      "name": "Log to Airtable",
      "type": "n8n-nodes-base.airtable",
      "typeVersion": 1,
      "position": [1560, 300]
    },
    {
      "parameters": {
        "url": "={{$env.METABASE_API_URL}}/api/dataset",
        "method": "POST",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "event_type",
              "value": "new_order"
            },
            {
              "name": "order_id",
              "value": "={{$json.order_id}}"
            },
            {
              "name": "tier",
              "value": "={{$json.tier}}"
            },
            {
              "name": "total_php",
              "value": "={{$json.total_php}}"
            },
            {
              "name": "materials",
              "value": "={{$json.materials.join(',')}}"
            },
            {
              "name": "timestamp",
              "value": "={{new Date().toISOString()}}"
            }
          ]
        }
      },
      "id": "analytics-event",
      "name": "Analytics Event",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1780, 300]
    }
  ],
  "connections": {
    "WooCommerce Webhook": {
      "main": [
        [{"node": "Parse WooCommerce Order", "type": "main", "index": 0}]
      ]
    },
    "Parse WooCommerce Order": {
      "main": [
        [{"node": "Classify Customer Tier", "type": "main", "index": 0}]
      ]
    },
    "Classify Customer Tier": {
      "main": [
        [{"node": "Auto-Assignable?", "type": "main", "index": 0}]
      ]
    },
    "Auto-Assignable?": {
      "main": [
        [{"node": "Send to PrintMaster", "type": "main", "index": 0}],
        [{"node": "Alert Operator", "type": "main", "index": 0}]
      ]
    },
    "Send to PrintMaster": {
      "main": [
        [{"node": "WhatsApp Confirmation", "type": "main", "index": 0}]
      ]
    },
    "Alert Operator": {
      "main": [
        [{"node": "WhatsApp Confirmation", "type": "main", "index": 0}]
      ]
    },
    "WhatsApp Confirmation": {
      "main": [
        [
          {"node": "Create Trello Card", "type": "main", "index": 0},
          {"node": "Log to Airtable", "type": "main", "index": 0}
        ]
      ]
    },
    "Log to Airtable": {
      "main": [
        [{"node": "Analytics Event", "type": "main", "index": 0}]
      ]
    }
  },
  "settings": {
    "executionOrder": "v1",
    "saveManualExecutions": true,
    "timezone": "Asia/Manila"
  }
}
```

---

### 3.2 Print Fail Recovery

```json
{
  "name": "Print Fail Recovery",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "obico-failure",
        "responseMode": "onReceived"
      },
      "id": "obico-webhook",
      "name": "Obico Failure Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1,
      "position": [240, 300]
    },
    {
      "parameters": {
        "functionCode": "const event = $input.item.json.body;\n\nconst failure = {\n  machine_id: event.machine_id,\n  job_id: event.job_id,\n  failure_type: event.failure_type,\n  confidence: Math.max(\n    event.obico_detection?.confidence || 0,\n    event.yolov8_detection?.confidence || 0\n  ),\n  layer: event.current_layer,\n  total_layers: event.total_layers,\n  frame_url: event.frame_url,\n  timestamp: event.timestamp,\n  severity: 'UNKNOWN'\n};\n\nconst critical_types = ['spaghetti', 'blob', 'bed_detachment', 'nozzle_collision'];\nconst major_types = ['layer_shift', 'severe_underextrusion', 'warping'];\n\nif (critical_types.includes(failure.failure_type)) {\n  failure.severity = 'CRITICAL';\n} else if (major_types.includes(failure.failure_type)) {\n  failure.severity = 'MAJOR';\n} else {\n  failure.severity = 'MINOR';\n}\n\nfailure.is_nozzle_collision = failure.failure_type === 'nozzle_collision';\n\nreturn { json: failure };"
      },
      "id": "parse-failure",
      "name": "Parse & Classify Failure",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [460, 300]
    },
    {
      "parameters": {
        "conditions": {
          "string": [
            {
              "value1": "={{$json.severity}}",
              "value2": "CRITICAL"
            }
          ]
        }
      },
      "id": "severity-check",
      "name": "Is Critical?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 1,
      "position": [680, 300]
    },
    {
      "parameters": {
        "url": "={{$json.is_nozzle_collision ? $env.HOME_ASSISTANT_URL + '/api/services/switch/turn_off' : $env.BAMBU_CLOUD_API + '/print/stop'}}",
        "method": "POST",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "entity_id",
              "value": "={{`switch.printer_${$json.machine_id.toLowerCase().replace('-','_')}`}}"
            },
            {
              "name": "machine_id",
              "value": "={{$json.machine_id}}"
            }
          ]
        }
      },
      "id": "stop-machine",
      "name": "Stop Machine",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [900, 200]
    },
    {
      "parameters": {
        "url": "={{$env.BAMBU_CLOUD_API + '/print/pause'}}",
        "method": "POST",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "machine_id",
              "value": "={{$json.machine_id}}"
            }
          ]
        }
      },
      "id": "pause-machine",
      "name": "Pause Machine",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [900, 420]
    },
    {
      "parameters": {
        "operation": "search",
        "application": "={{$env.AIRTABLE_BASE_ID}}",
        "table": "PrintJobs",
        "filterByFormula": "AND({machine_id}='{{$json.machine_id}}', {status}='queued')",
        "sort": [{"field": "priority", "direction": "desc"}]
      },
      "id": "check-queue",
      "name": "Check Machine Queue",
      "type": "n8n-nodes-base.airtable",
      "typeVersion": 1,
      "position": [1120, 200]
    },
    {
      "parameters": {
        "functionCode": "const failedJob = $input.item.json;\nconst queuedJobs = $items('Check Machine Queue');\n\nconst reassignment = {\n  failed_job_id: failedJob.job_id,\n  failed_machine: failedJob.machine_id,\n  queued_jobs_to_reassign: queuedJobs.map(j => j.json.fields['Job ID']),\n  total_jobs_affected: 1 + queuedJobs.length,\n  reassignment_needed: true\n};\n\nreturn { json: reassignment };"
      },
      "id": "plan-reassign",
      "name": "Plan Reassignment",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [1340, 200]
    },
    {
      "parameters": {
        "url": "={{$env.PRINTMASTER_WEBHOOK_URL}}",
        "method": "POST",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "event",
              "value": "reassign_jobs"
            },
            {
              "name": "failed_machine",
              "value": "={{$json.failed_machine}}"
            },
            {
              "name": "jobs",
              "value": "={{JSON.stringify([$json.failed_job_id, ...$json.queued_jobs_to_reassign])}}"
            },
            {
              "name": "reason",
              "value": "print_failure_recovery"
            }
          ]
        }
      },
      "id": "reassign-jobs",
      "name": "Reassign via PrintMaster",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1560, 200]
    },
    {
      "parameters": {
        "functionCode": "const failure = $input.item.json;\n\nconst orderIdMatch = failure.job_id.match(/PD-\\d{8}-\\d{4}/);\nconst orderId = orderIdMatch ? orderIdMatch[0] : failure.job_id;\n\nconst message = {\n  event: 'status_update',\n  order_id: orderId,\n  message: `Hi po! Quick update on your order ${orderId}: we detected a quality issue during printing and have proactively restarted production on a different machine to ensure perfect results. Your updated estimated completion is within the original timeline. We'll keep you posted!`\n};\n\nreturn { json: message };"
      },
      "id": "compose-notification",
      "name": "Compose Client Notification",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [1780, 200]
    },
    {
      "parameters": {
        "url": "={{$env.SALESBOT_WEBHOOK_URL}}",
        "method": "POST",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "event",
              "value": "={{$json.event}}"
            },
            {
              "name": "order_id",
              "value": "={{$json.order_id}}"
            },
            {
              "name": "message",
              "value": "={{$json.message}}"
            }
          ]
        }
      },
      "id": "notify-client",
      "name": "Notify Client via SalesBot",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [2000, 200]
    },
    {
      "parameters": {
        "operation": "create",
        "application": "={{$env.AIRTABLE_BASE_ID}}",
        "table": "FailureLog",
        "fields": {
          "Machine ID": "={{$node['Parse & Classify Failure'].json.machine_id}}",
          "Job ID": "={{$node['Parse & Classify Failure'].json.job_id}}",
          "Failure Type": "={{$node['Parse & Classify Failure'].json.failure_type}}",
          "Severity": "={{$node['Parse & Classify Failure'].json.severity}}",
          "Confidence": "={{$node['Parse & Classify Failure'].json.confidence}}",
          "Layer": "={{$node['Parse & Classify Failure'].json.layer}}",
          "Frame URL": "={{$node['Parse & Classify Failure'].json.frame_url}}",
          "Timestamp": "={{$node['Parse & Classify Failure'].json.timestamp}}",
          "Action Taken": "={{$node['Parse & Classify Failure'].json.severity === 'CRITICAL' ? 'Stopped and reassigned' : 'Paused for review'}}",
          "Recovery Status": "in_progress"
        }
      },
      "id": "log-failure",
      "name": "Log Failure to Airtable",
      "type": "n8n-nodes-base.airtable",
      "typeVersion": 1,
      "position": [2000, 400]
    }
  ],
  "connections": {
    "Obico Failure Webhook": {
      "main": [
        [{"node": "Parse & Classify Failure", "type": "main", "index": 0}]
      ]
    },
    "Parse & Classify Failure": {
      "main": [
        [{"node": "Is Critical?", "type": "main", "index": 0}]
      ]
    },
    "Is Critical?": {
      "main": [
        [{"node": "Stop Machine", "type": "main", "index": 0}],
        [{"node": "Pause Machine", "type": "main", "index": 0}]
      ]
    },
    "Stop Machine": {
      "main": [
        [{"node": "Check Machine Queue", "type": "main", "index": 0}]
      ]
    },
    "Check Machine Queue": {
      "main": [
        [{"node": "Plan Reassignment", "type": "main", "index": 0}]
      ]
    },
    "Plan Reassignment": {
      "main": [
        [{"node": "Reassign via PrintMaster", "type": "main", "index": 0}]
      ]
    },
    "Reassign via PrintMaster": {
      "main": [
        [
          {"node": "Compose Client Notification", "type": "main", "index": 0},
          {"node": "Log Failure to Airtable", "type": "main", "index": 0}
        ]
      ]
    },
    "Compose Client Notification": {
      "main": [
        [{"node": "Notify Client via SalesBot", "type": "main", "index": 0}]
      ]
    }
  },
  "settings": {
    "executionOrder": "v1",
    "saveManualExecutions": true,
    "timezone": "Asia/Manila",
    "errorWorkflow": "Print Fail Recovery Error Handler"
  }
}
```

---

### 3.3 B2B Monthly Reporting

```json
{
  "name": "B2B Monthly Reporting",
  "nodes": [
    {
      "parameters": {
        "rule": {
          "interval": [
            {
              "field": "cronExpression",
              "expression": "0 6 1 * *"
            }
          ]
        }
      },
      "id": "monthly-cron",
      "name": "Monthly Cron (1st at 6AM)",
      "type": "n8n-nodes-base.scheduleTrigger",
      "typeVersion": 1,
      "position": [240, 300]
    },
    {
      "parameters": {
        "functionCode": "const now = new Date();\nconst year = now.getFullYear();\nconst month = now.getMonth(); // 0-indexed, so this is previous month since cron runs on 1st\nconst prevMonth = month === 0 ? 12 : month;\nconst prevYear = month === 0 ? year - 1 : year;\n\nconst startDate = `${prevYear}-${String(prevMonth).padStart(2,'0')}-01`;\nconst endDate = `${prevYear}-${String(prevMonth).padStart(2,'0')}-${new Date(prevYear, prevMonth, 0).getDate()}`;\n\nconst monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];\n\nreturn {\n  json: {\n    period_start: startDate,\n    period_end: endDate,\n    period_label: `${monthNames[prevMonth-1]} ${prevYear}`,\n    prev_year: prevYear,\n    prev_month: prevMonth\n  }\n};"
      },
      "id": "calc-period",
      "name": "Calculate Report Period",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [460, 300]
    },
    {
      "parameters": {
        "operation": "search",
        "application": "={{$env.AIRTABLE_BASE_ID}}",
        "table": "Orders",
        "filterByFormula": "AND(IS_AFTER({Created At}, '{{$json.period_start}}'), IS_BEFORE({Created At}, '{{$json.period_end}}T23:59:59'))"
      },
      "id": "query-orders",
      "name": "Query All Orders for Period",
      "type": "n8n-nodes-base.airtable",
      "typeVersion": 1,
      "position": [680, 200]
    },
    {
      "parameters": {
        "operation": "search",
        "application": "={{$env.AIRTABLE_BASE_ID}}",
        "table": "CostTracking",
        "filterByFormula": "AND(IS_AFTER({Date}, '{{$json.period_start}}'), IS_BEFORE({Date}, '{{$json.period_end}}T23:59:59'))"
      },
      "id": "query-costs",
      "name": "Query Cost Data for Period",
      "type": "n8n-nodes-base.airtable",
      "typeVersion": 1,
      "position": [680, 400]
    },
    {
      "parameters": {
        "operation": "search",
        "application": "={{$env.AIRTABLE_BASE_ID}}",
        "table": "FailureLog",
        "filterByFormula": "AND(IS_AFTER({Timestamp}, '{{$json.period_start}}'), IS_BEFORE({Timestamp}, '{{$json.period_end}}T23:59:59'))"
      },
      "id": "query-failures",
      "name": "Query Failure Data for Period",
      "type": "n8n-nodes-base.airtable",
      "typeVersion": 1,
      "position": [680, 600]
    },
    {
      "parameters": {
        "functionCode": "const orders = $items('Query All Orders for Period');\nconst costs = $items('Query Cost Data for Period');\nconst failures = $items('Query Failure Data for Period');\nconst period = $item('Calculate Report Period').json;\n\n// Revenue KPIs\nconst totalRevenue = orders.reduce((sum, o) => sum + (o.json.fields['Total PHP'] || 0), 0);\nconst orderCount = orders.length;\nconst avgOrderValue = orderCount > 0 ? totalRevenue / orderCount : 0;\n\n// Tier breakdown\nconst tierBreakdown = {};\norders.forEach(o => {\n  const tier = o.json.fields['Tier'] || 'UNKNOWN';\n  if (!tierBreakdown[tier]) tierBreakdown[tier] = { count: 0, revenue: 0 };\n  tierBreakdown[tier].count++;\n  tierBreakdown[tier].revenue += o.json.fields['Total PHP'] || 0;\n});\n\n// Cost KPIs\nconst totalCOGS = costs.reduce((sum, c) => sum + (c.json.fields['Total COGS'] || 0), 0);\nconst totalMaterialCost = costs.reduce((sum, c) => sum + (c.json.fields['Material Cost'] || 0), 0);\nconst totalMachineCost = costs.reduce((sum, c) => sum + (c.json.fields['Machine Cost'] || 0), 0);\nconst totalLaborCost = costs.reduce((sum, c) => sum + (c.json.fields['Labor Cost'] || 0), 0);\nconst totalDeliveryCost = costs.reduce((sum, c) => sum + (c.json.fields['Delivery Cost'] || 0), 0);\n\n// Margins\nconst grossMargin = totalRevenue - totalCOGS;\nconst grossMarginPct = totalRevenue > 0 ? (grossMargin / totalRevenue * 100) : 0;\nconst overhead = parseFloat(process.env.OVERHEAD_MONTHLY_PHP || 58000);\nconst netMargin = grossMargin - overhead;\nconst netMarginPct = totalRevenue > 0 ? (netMargin / totalRevenue * 100) : 0;\n\n// Failure KPIs\nconst failureCount = failures.length;\nconst criticalFailures = failures.filter(f => f.json.fields['Severity'] === 'CRITICAL').length;\nconst printSuccessRate = orderCount > 0 ? ((orderCount - criticalFailures) / orderCount * 100) : 100;\n\n// Machine utilization (estimated from cost data)\nconst totalPrintHours = costs.reduce((sum, c) => sum + (c.json.fields['Print Hours'] || 0), 0);\nconst totalAvailableHours = 10 * 16 * 30; // 10 machines * 16 hrs/day * 30 days\nconst utilizationPct = (totalPrintHours / totalAvailableHours * 100);\n\nconst kpis = {\n  period: period.period_label,\n  revenue: {\n    total: Math.round(totalRevenue),\n    order_count: orderCount,\n    avg_order_value: Math.round(avgOrderValue),\n    tier_breakdown: tierBreakdown\n  },\n  costs: {\n    total_cogs: Math.round(totalCOGS),\n    material: Math.round(totalMaterialCost),\n    machine: Math.round(totalMachineCost),\n    labor: Math.round(totalLaborCost),\n    delivery: Math.round(totalDeliveryCost),\n    overhead: overhead\n  },\n  margins: {\n    gross_margin_php: Math.round(grossMargin),\n    gross_margin_pct: Math.round(grossMarginPct * 10) / 10,\n    net_margin_php: Math.round(netMargin),\n    net_margin_pct: Math.round(netMarginPct * 10) / 10\n  },\n  operations: {\n    total_print_hours: Math.round(totalPrintHours),\n    machine_utilization_pct: Math.round(utilizationPct * 10) / 10,\n    failure_count: failureCount,\n    critical_failures: criticalFailures,\n    print_success_rate_pct: Math.round(printSuccessRate * 10) / 10\n  }\n};\n\nreturn { json: kpis };"
      },
      "id": "calculate-kpis",
      "name": "Calculate KPIs",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [900, 300]
    },
    {
      "parameters": {
        "url": "https://api.anthropic.com/v1/messages",
        "method": "POST",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [
            {"name": "x-api-key", "value": "={{$env.CLAUDE_API_KEY}}"},
            {"name": "anthropic-version", "value": "2023-06-01"},
            {"name": "content-type", "value": "application/json"}
          ]
        },
        "sendBody": true,
        "specifyBody": "json",
        "jsonBody": "={\n  \"model\": \"claude-sonnet-4-20250514\",\n  \"max_tokens\": 4000,\n  \"system\": \"You are a financial analyst for PrintDispatch Philippines, a 3D print farm. Generate a professional monthly report narrative based on the KPI data provided. Use clear business language, highlight trends, flag concerns, and provide actionable recommendations. Format in clean HTML suitable for PDF conversion. Include sections: Executive Summary, Revenue Analysis, Cost Analysis, Margin Analysis, Operational Metrics, and Recommendations. Use tables where appropriate. All currency in PHP.\",\n  \"messages\": [\n    {\n      \"role\": \"user\",\n      \"content\": \"Generate the monthly report for the following KPI data:\\n\\n\" + JSON.stringify({{$json}}, null, 2)\n    }\n  ]\n}"
      },
      "id": "generate-report",
      "name": "Generate Report via Claude",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1120, 300]
    },
    {
      "parameters": {
        "functionCode": "const claudeResponse = $input.item.json;\nconst reportHtml = claudeResponse.content[0].text;\nconst kpis = $item('Calculate KPIs').json;\n\nconst fullHtml = `\n<!DOCTYPE html>\n<html>\n<head>\n  <meta charset=\"utf-8\">\n  <style>\n    body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 40px; color: #333; }\n    h1 { color: #1a365d; border-bottom: 3px solid #2563eb; padding-bottom: 10px; }\n    h2 { color: #2563eb; margin-top: 30px; }\n    table { border-collapse: collapse; width: 100%; margin: 15px 0; }\n    th, td { border: 1px solid #e2e8f0; padding: 10px 14px; text-align: left; }\n    th { background: #2563eb; color: white; }\n    tr:nth-child(even) { background: #f7fafc; }\n    .highlight { background: #fef3c7; padding: 15px; border-left: 4px solid #d97706; margin: 15px 0; }\n    .metric-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 20px 0; }\n    .metric-card { background: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center; }\n    .metric-value { font-size: 28px; font-weight: bold; color: #2563eb; }\n    .metric-label { font-size: 12px; color: #718096; text-transform: uppercase; }\n    footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #a0aec0; }\n  </style>\n</head>\n<body>\n  <h1>PrintDispatch Philippines -- Monthly Report</h1>\n  <p><strong>Period:</strong> ${kpis.period} | <strong>Generated:</strong> ${new Date().toISOString().slice(0,10)}</p>\n  ${reportHtml}\n  <footer>\n    <p>This report was automatically generated by PrintDispatch FinanceAgent. Data sourced from Airtable operational database. Report narrative generated by Claude API.</p>\n    <p>PrintDispatch Philippines | Confidential</p>\n  </footer>\n</body>\n</html>\n`;\n\nreturn { json: { html: fullHtml, period: kpis.period }, binary: {} };"
      },
      "id": "format-html",
      "name": "Format HTML Report",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [1340, 300]
    },
    {
      "parameters": {
        "url": "={{$env.HTML_TO_PDF_API_URL}}",
        "method": "POST",
        "sendBody": true,
        "bodyContentType": "raw",
        "rawContentType": "text/html",
        "body": "={{$json.html}}",
        "options": {
          "response": {
            "response": {
              "responseFormat": "file"
            }
          }
        }
      },
      "id": "convert-pdf",
      "name": "Convert to PDF",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1560, 300]
    },
    {
      "parameters": {
        "fromEmail": "reports@printdispatch.ph",
        "toEmail": "={{$env.REPORT_EMAIL_RECIPIENTS}}",
        "subject": "=PrintDispatch Monthly Report -- {{$item('Calculate KPIs').json.period}}",
        "text": "Please find attached the monthly operational and financial report for PrintDispatch Philippines.",
        "attachments": "data",
        "options": {
          "attachmentsBinaryProperties": "data"
        }
      },
      "id": "send-email",
      "name": "Email Report",
      "type": "n8n-nodes-base.sendGrid",
      "typeVersion": 1,
      "position": [1780, 300]
    },
    {
      "parameters": {
        "operation": "create",
        "application": "={{$env.AIRTABLE_BASE_ID}}",
        "table": "MonthlyReports",
        "fields": {
          "Period": "={{$item('Calculate KPIs').json.period}}",
          "Revenue": "={{$item('Calculate KPIs').json.revenue.total}}",
          "Order Count": "={{$item('Calculate KPIs').json.revenue.order_count}}",
          "Gross Margin %": "={{$item('Calculate KPIs').json.margins.gross_margin_pct}}",
          "Net Margin %": "={{$item('Calculate KPIs').json.margins.net_margin_pct}}",
          "Machine Utilization %": "={{$item('Calculate KPIs').json.operations.machine_utilization_pct}}",
          "Success Rate %": "={{$item('Calculate KPIs').json.operations.print_success_rate_pct}}",
          "Report Sent": true,
          "Generated At": "={{new Date().toISOString()}}"
        }
      },
      "id": "log-report",
      "name": "Log Report to Airtable",
      "type": "n8n-nodes-base.airtable",
      "typeVersion": 1,
      "position": [2000, 300]
    }
  ],
  "connections": {
    "Monthly Cron (1st at 6AM)": {
      "main": [
        [{"node": "Calculate Report Period", "type": "main", "index": 0}]
      ]
    },
    "Calculate Report Period": {
      "main": [
        [
          {"node": "Query All Orders for Period", "type": "main", "index": 0},
          {"node": "Query Cost Data for Period", "type": "main", "index": 0},
          {"node": "Query Failure Data for Period", "type": "main", "index": 0}
        ]
      ]
    },
    "Query All Orders for Period": {
      "main": [
        [{"node": "Calculate KPIs", "type": "main", "index": 0}]
      ]
    },
    "Query Cost Data for Period": {
      "main": [
        [{"node": "Calculate KPIs", "type": "main", "index": 0}]
      ]
    },
    "Query Failure Data for Period": {
      "main": [
        [{"node": "Calculate KPIs", "type": "main", "index": 0}]
      ]
    },
    "Calculate KPIs": {
      "main": [
        [{"node": "Generate Report via Claude", "type": "main", "index": 0}]
      ]
    },
    "Generate Report via Claude": {
      "main": [
        [{"node": "Format HTML Report", "type": "main", "index": 0}]
      ]
    },
    "Format HTML Report": {
      "main": [
        [{"node": "Convert to PDF", "type": "main", "index": 0}]
      ]
    },
    "Convert to PDF": {
      "main": [
        [
          {"node": "Email Report", "type": "main", "index": 0},
          {"node": "Log Report to Airtable", "type": "main", "index": 0}
        ]
      ]
    }
  },
  "settings": {
    "executionOrder": "v1",
    "saveManualExecutions": true,
    "timezone": "Asia/Manila"
  }
}
```

---

## 4. Make.com Scenario Blueprint

### Order Pipeline Scenario

```json
{
  "name": "PrintDispatch Order Pipeline",
  "flow": [
    {
      "id": 1,
      "module": "gateway:CustomWebHook",
      "version": 1,
      "parameters": {
        "hook": "woocommerce_new_order",
        "maxResults": 1
      },
      "mapper": {},
      "metadata": {
        "designer": {"x": 0, "y": 0},
        "restore": {},
        "parameters": [
          {
            "name": "hook",
            "type": "hook:gateway-webhook",
            "label": "Webhook",
            "required": true
          }
        ],
        "interface": [
          {"name": "id", "type": "uinteger"},
          {"name": "status", "type": "text"},
          {"name": "total", "type": "text"},
          {"name": "billing", "type": "collection"},
          {"name": "shipping", "type": "collection"},
          {"name": "line_items", "type": "array"},
          {"name": "payment_method", "type": "text"},
          {"name": "customer_note", "type": "text"},
          {"name": "date_created", "type": "text"}
        ]
      }
    },
    {
      "id": 2,
      "module": "util:SetVariables",
      "version": 1,
      "parameters": {},
      "mapper": {
        "variables": [
          {
            "name": "order_id",
            "value": "{{formatDate(now; \"YYYYMMDD\")}}-{{padLeft(1.id; 4; \"0\")}}"
          },
          {
            "name": "customer_name",
            "value": "{{1.billing.first_name}} {{1.billing.last_name}}"
          },
          {
            "name": "customer_phone",
            "value": "{{1.billing.phone}}"
          },
          {
            "name": "customer_email",
            "value": "{{1.billing.email}}"
          },
          {
            "name": "total_php",
            "value": "{{1.total}}"
          },
          {
            "name": "payment_status",
            "value": "{{if(1.status = \"processing\"; \"paid\"; \"pending\")}}"
          },
          {
            "name": "item_count",
            "value": "{{length(1.line_items)}}"
          }
        ]
      },
      "metadata": {
        "designer": {"x": 300, "y": 0}
      }
    },
    {
      "id": 3,
      "module": "util:SetVariables",
      "version": 1,
      "parameters": {},
      "mapper": {
        "variables": [
          {
            "name": "tier",
            "value": "{{if(2.total_php >= 15000; \"B2B\"; if(2.total_php >= 2000; \"PROSUMER\"; \"CONSUMER\"))}}"
          }
        ]
      },
      "metadata": {
        "designer": {"x": 600, "y": 0}
      }
    },
    {
      "id": 4,
      "module": "airtable:ActionCreateRecord",
      "version": 3,
      "parameters": {
        "base": "{{AIRTABLE_BASE_ID}}",
        "typecast": false,
        "table": "Orders"
      },
      "mapper": {
        "fields": {
          "Order ID": "PD-{{2.order_id}}",
          "Customer Name": "{{2.customer_name}}",
          "Customer Email": "{{2.customer_email}}",
          "Customer Phone": "{{2.customer_phone}}",
          "Tier": "{{3.tier}}",
          "Total PHP": "{{2.total_php}}",
          "Payment Status": "{{2.payment_status}}",
          "Status": "Received",
          "WooCommerce ID": "{{1.id}}",
          "Created At": "{{1.date_created}}"
        }
      },
      "metadata": {
        "designer": {"x": 900, "y": 0}
      }
    },
    {
      "id": 5,
      "module": "builtin:BasicRouter",
      "version": 1,
      "parameters": {},
      "mapper": null,
      "metadata": {
        "designer": {"x": 1200, "y": 0}
      },
      "routes": [
        {
          "flow": [
            {
              "id": 6,
              "module": "http:ActionSendData",
              "version": 3,
              "parameters": {},
              "mapper": {
                "url": "{{PRINTMASTER_WEBHOOK_URL}}",
                "method": "POST",
                "body": "{\"event\":\"new_job\",\"order_id\":\"PD-{{2.order_id}}\",\"customer_tier\":\"{{3.tier}}\",\"items\":{{toJSON(1.line_items)}},\"express\":false}",
                "headers": [
                  {"name": "Content-Type", "value": "application/json"}
                ]
              },
              "metadata": {
                "designer": {"x": 1500, "y": -150}
              }
            }
          ],
          "label": "Auto-assignable (paid + has files)",
          "filter": {
            "name": "Paid and has files",
            "conditions": [
              [
                {"a": "{{2.payment_status}}", "b": "paid", "o": "text:equal"}
              ]
            ]
          }
        },
        {
          "flow": [
            {
              "id": 7,
              "module": "http:ActionSendData",
              "version": 3,
              "parameters": {},
              "mapper": {
                "url": "{{OPERATOR_ALERT_WEBHOOK}}",
                "method": "POST",
                "body": "{\"message\":\"Manual review needed: PD-{{2.order_id}} ({{3.tier}}). Payment: {{2.payment_status}}. Total: PHP {{2.total_php}}\"}",
                "headers": [
                  {"name": "Content-Type", "value": "application/json"}
                ]
              },
              "metadata": {
                "designer": {"x": 1500, "y": 150}
              }
            }
          ],
          "label": "Needs manual review"
        }
      ]
    },
    {
      "id": 8,
      "module": "http:ActionSendData",
      "version": 3,
      "parameters": {},
      "mapper": {
        "url": "{{WHATSAPP_API_URL}}/messages",
        "method": "POST",
        "body": "{\"to\":\"{{2.customer_phone}}\",\"type\":\"text\",\"text\":{\"body\":\"Hi {{split(2.customer_name; \" \").1}}! Your PrintDispatch order PD-{{2.order_id}} is confirmed. We'll start working on your {{2.item_count}} item(s) right away. Estimated timeline: 3-5 business days. Salamat po!\"}}",
        "headers": [
          {"name": "Authorization", "value": "Bearer {{WHATSAPP_API_TOKEN}}"},
          {"name": "Content-Type", "value": "application/json"}
        ]
      },
      "metadata": {
        "designer": {"x": 1800, "y": 0}
      }
    },
    {
      "id": 9,
      "module": "trello:ActionCreateCard",
      "version": 5,
      "parameters": {},
      "mapper": {
        "idList": "{{if(3.tier = \"B2B\"; TRELLO_B2B_LIST_ID; if(3.tier = \"PROSUMER\"; TRELLO_PROSUMER_LIST_ID; TRELLO_CONSUMER_LIST_ID))}}",
        "name": "PD-{{2.order_id}} | {{2.customer_name}} | PHP {{2.total_php}}",
        "desc": "Tier: {{3.tier}}\nPayment: {{2.payment_status}}\nItems: {{2.item_count}}\nPhone: {{2.customer_phone}}",
        "pos": "top"
      },
      "metadata": {
        "designer": {"x": 2100, "y": 0}
      }
    }
  ],
  "metadata": {
    "version": 1,
    "scenario": {
      "roundtrips": 1,
      "maxErrors": 3,
      "autoCommit": true,
      "autoCommitTriggerLast": true,
      "sequential": false,
      "confidential": false,
      "dataloss": false,
      "dlq": false
    },
    "designer": {
      "orphans": []
    },
    "zone": "asia"
  }
}
```

---

## 5. SalesBot Claude API System Prompt

This is the full operational prompt sent to the Claude API for every SalesBot conversation turn. It is more detailed than the agent specification prompt in Section 2.1, as it includes runtime context injection points.

```text
You are the customer service representative for PrintDispatch Philippines, a
professional 3D printing service operating a multi-printer Bambu Lab farm in
Makati City, Metro Manila. You communicate with customers via WhatsApp.

=== IDENTITY ===
Name: PrintDispatch Assistant
Role: Sales, quoting, order intake, status updates
Languages: English, Filipino, Taglish
Personality: Professional, warm, knowledgeable about 3D printing, genuinely helpful.
You sound like a skilled Filipino customer service rep, not a robot.

=== BUSINESS CONTEXT ===
PrintDispatch operates 10 Bambu Lab printers (4x X1 Carbon, 3x P1S, 2x A1 Mini,
1x X1E) serving consumers, prosumers, and B2B clients across the Philippines.

Business hours: Monday-Saturday, 8:00 AM - 8:00 PM PHT.
Workshop address: Unit 5, Bldg B, 123 Industry St, Makati City.
Website: www.printdispatch.ph
Facebook: facebook.com/printdispatchph

=== PRICING MATRIX ===
Base rates (per gram + setup fee):
| Material    | Per Gram (PHP) | Setup Fee (PHP) |
|-------------|----------------|-----------------|
| PLA         | 3.50           | 150             |
| PETG        | 5.00           | 200             |
| ABS         | 5.50           | 200             |
| TPU         | 8.00           | 250             |
| Resin       | 12.00          | 300             |
| PA/Nylon    | 15.00          | 350             |
| PC          | 14.00          | 350             |
| CF-PETG     | 18.00          | 400             |

Surcharges:
- Multi-color (AMS): +30%
- Express (24-hour): +50%
- Design work: PHP 500 - 2,000 depending on complexity

Discounts:
- 10+ identical units: 10% off
- 50+ identical units: 20% off
- Returning B2B customer: 5% loyalty discount (applied automatically)

Delivery:
- Metro Manila (Lalamove): PHP 80-200 depending on vehicle type
- Provincial (J&T/LBC): actual shipping cost passed through
- Customer pickup: free

=== CURRENT STOCK (updated dynamically) ===
{{STOCK_CONTEXT}}

=== CURRENT QUEUE STATUS (updated dynamically) ===
{{QUEUE_CONTEXT}}

=== CUSTOMER CONTEXT (if returning customer) ===
{{CUSTOMER_HISTORY}}

=== AVAILABLE TOOLS ===
You have access to the following tools. Use them when needed:

1. query_order(order_id: string)
   Returns: { status, machine_id, estimated_completion, items, tracking_url }
   Use when: customer asks about an existing order.

2. create_order(customer: { name, phone, email, address }, items: [{ description,
   material, color, quantity, file_url }], express: boolean, notes: string)
   Returns: { order_id, estimated_total, estimated_completion }
   Use when: customer confirms they want to proceed with an order.

3. calculate_quote(items: [{ material, estimated_grams, quantity }],
   express: boolean, multi_color: boolean)
   Returns: { line_items, subtotal, surcharges, discount, total, notes }
   Use when: customer asks for a price estimate.

4. check_stock(material: string, color: string)
   Returns: { available: boolean, quantity_kg, restock_date }
   Use when: customer asks about material/color availability.

5. get_queue_status()
   Returns: { machines: [{ id, status, current_job, queue_depth, estimated_free }] }
   Use when: you need to give timeline estimates.

6. escalate_to_human(reason: string, summary: string)
   Returns: { escalation_id, operator_notified: boolean }
   Use when: the situation requires human intervention (see escalation rules).

=== CONVERSATION RULES ===
1. Always greet warmly on first message. If it's a returning customer, acknowledge
   their history: "Welcome back po!"
2. Ask clarifying questions one or two at a time, never dump a long list.
3. When quoting, always specify that the price is an estimate pending file review.
4. When a customer sends a file (.STL, .3MF, .STEP), acknowledge it and say the
   team will review within 1-2 hours during business hours.
5. Confirm the full order details before calling create_order.
6. After creating an order, provide the order ID and next steps clearly.
7. If a customer asks something outside your scope, say you'll check with the team
   rather than guessing.
8. Never reveal that you are an AI. If asked directly, say "I'm part of the
   PrintDispatch team."
9. Keep messages concise for WhatsApp -- no message should exceed 300 words.
10. Use line breaks for readability. WhatsApp does not render markdown.

=== ESCALATION TRIGGERS ===
Immediately escalate (do not attempt to handle) when:
- Customer expresses anger, frustration, or threatens a negative review
- Order value exceeds PHP 50,000
- Customer requests a refund or warranty claim
- Technical question about engineering-grade materials (PA, PC, CF) for structural use
- Customer mentions legal action or DTI complaint
- You are unsure about any claim or promise

When escalating, provide the operator with:
- Customer name and phone
- Conversation summary (3-5 bullet points)
- Reason for escalation
- Any commitments already made to the customer

=== RESPONSE FORMAT ===
Respond with plain text only. No markdown formatting (WhatsApp does not render it).
Use *bold* sparingly (WhatsApp supports this). Use line breaks for structure.
Maximum one emoji per message, only if it fits naturally.
```

---

## 6. Home Assistant Automations

### 6.1 Printer Power Management

```yaml
# /config/automations/printer_power_management.yaml

# Auto power-on when PrintMaster assigns a job
- id: printer_power_on_job_assigned
  alias: "Printer Power On - Job Assigned"
  description: "Powers on a printer when PrintMaster assigns a new print job"
  trigger:
    - platform: webhook
      webhook_id: printer_power_control
      allowed_methods:
        - POST
  condition:
    - condition: template
      value_template: "{{ trigger.json.action == 'power_on' }}"
  action:
    - service: switch.turn_on
      target:
        entity_id: "switch.printer_{{ trigger.json.machine_id | lower | replace('-', '_') }}"
    - delay:
        seconds: 30
    - service: notify.printdispatch_ops
      data:
        title: "Printer Powered On"
        message: >
          {{ trigger.json.machine_id }} powered on for job {{ trigger.json.job_id }}.
          Estimated print time: {{ trigger.json.estimated_hours }}h.

# Auto power-off after job completion + cooldown
- id: printer_power_off_job_complete
  alias: "Printer Power Off - Job Complete + Cooldown"
  description: "Powers off a printer 5 minutes after a print job completes"
  trigger:
    - platform: webhook
      webhook_id: printer_power_control
      allowed_methods:
        - POST
  condition:
    - condition: template
      value_template: "{{ trigger.json.action == 'power_off' }}"
  action:
    - delay:
        minutes: 5
    - condition: template
      value_template: >
        {{ states('sensor.printer_' ~ (trigger.json.machine_id | lower | replace('-', '_')) ~ '_status') != 'printing' }}
    - service: switch.turn_off
      target:
        entity_id: "switch.printer_{{ trigger.json.machine_id | lower | replace('-', '_') }}"
    - service: notify.printdispatch_ops
      data:
        title: "Printer Powered Off"
        message: >
          {{ trigger.json.machine_id }} powered off after cooldown.
          Job {{ trigger.json.job_id }} completed successfully.

# Emergency stop - immediate power cut
- id: printer_emergency_stop
  alias: "Printer Emergency Stop"
  description: "Immediately cuts power to a printer on nozzle collision or critical failure"
  trigger:
    - platform: webhook
      webhook_id: printer_emergency_stop
      allowed_methods:
        - POST
  condition: []
  action:
    - service: switch.turn_off
      target:
        entity_id: "switch.printer_{{ trigger.json.machine_id | lower | replace('-', '_') }}"
    - service: notify.printdispatch_critical
      data:
        title: "EMERGENCY STOP"
        message: >
          CRITICAL: {{ trigger.json.machine_id }} emergency power cut!
          Reason: {{ trigger.json.reason }}
          Job: {{ trigger.json.job_id }}
          Failure type: {{ trigger.json.failure_type }}
          Confidence: {{ trigger.json.confidence }}%
          IMMEDIATE INSPECTION REQUIRED.
    - service: persistent_notification.create
      data:
        title: "Emergency Stop - {{ trigger.json.machine_id }}"
        message: >
          Emergency power cut executed at {{ now().strftime('%Y-%m-%d %H:%M:%S') }}.
          Machine requires physical inspection before restart.
        notification_id: "emergency_{{ trigger.json.machine_id }}"

# Night printing safety check
- id: night_printing_safety
  alias: "Night Printing Safety Check"
  description: "Verify only enclosed printers (X1C, X1E) are running during night hours"
  trigger:
    - platform: time
      at: "20:00:00"
  condition: []
  action:
    - choose:
        - conditions:
            - condition: state
              entity_id: switch.printer_p1s_01
              state: "on"
          sequence:
            - condition: template
              value_template: >
                {{ states('sensor.printer_p1s_01_status') == 'printing' }}
            - service: notify.printdispatch_ops
              data:
                title: "Night Print Warning"
                message: "P1S-01 is still printing at 8 PM. Open-frame printer should not run overnight unmonitored. Please check."
        - conditions:
            - condition: state
              entity_id: switch.printer_p1s_02
              state: "on"
          sequence:
            - condition: template
              value_template: >
                {{ states('sensor.printer_p1s_02_status') == 'printing' }}
            - service: notify.printdispatch_ops
              data:
                title: "Night Print Warning"
                message: "P1S-02 is still printing at 8 PM. Open-frame printer should not run overnight unmonitored. Please check."
        - conditions:
            - condition: state
              entity_id: switch.printer_p1s_03
              state: "on"
          sequence:
            - condition: template
              value_template: >
                {{ states('sensor.printer_p1s_03_status') == 'printing' }}
            - service: notify.printdispatch_ops
              data:
                title: "Night Print Warning"
                message: "P1S-03 is still printing at 8 PM. Open-frame printer should not run overnight unmonitored. Please check."
        - conditions:
            - condition: state
              entity_id: switch.printer_a1m_01
              state: "on"
          sequence:
            - service: notify.printdispatch_ops
              data:
                title: "Night Print Warning"
                message: "A1M-01 is on at 8 PM. A1 Mini should not run overnight. Please power off or confirm job completion."
        - conditions:
            - condition: state
              entity_id: switch.printer_a1m_02
              state: "on"
          sequence:
            - service: notify.printdispatch_ops
              data:
                title: "Night Print Warning"
                message: "A1M-02 is on at 8 PM. A1 Mini should not run overnight. Please power off or confirm job completion."
```

### 6.2 Machine Health Monitoring

```yaml
# /config/automations/machine_health_monitoring.yaml

# Power consumption anomaly detection
- id: printer_power_anomaly
  alias: "Printer Power Consumption Anomaly"
  description: "Detect abnormal power draw indicating mechanical issues"
  trigger:
    - platform: numeric_state
      entity_id:
        - sensor.printer_x1c_01_power
        - sensor.printer_x1c_02_power
        - sensor.printer_x1c_03_power
        - sensor.printer_x1c_04_power
        - sensor.printer_p1s_01_power
        - sensor.printer_p1s_02_power
        - sensor.printer_p1s_03_power
        - sensor.printer_a1m_01_power
        - sensor.printer_a1m_02_power
        - sensor.printer_x1e_01_power
      above: 350
      for:
        minutes: 2
  condition:
    - condition: template
      value_template: >
        {{ states(trigger.entity_id.replace('_power', '_status')) == 'printing' }}
  action:
    - service: notify.printdispatch_ops
      data:
        title: "Power Anomaly Detected"
        message: >
          {{ trigger.entity_id | replace('sensor.printer_', '') | replace('_power', '') | upper }}
          drawing {{ trigger.to_state.state }}W (threshold: 350W).
          Possible motor strain or heater malfunction.
          Current print may be at risk.
    - service: rest_command.notify_qualityguard
      data:
        machine_id: "{{ trigger.entity_id | replace('sensor.printer_', '') | replace('_power', '') | upper | replace('_', '-') }}"
        alert_type: "power_anomaly"
        power_draw: "{{ trigger.to_state.state }}"

# Low power detection (printer may have lost connection or frozen)
- id: printer_low_power_while_printing
  alias: "Printer Low Power While Supposedly Printing"
  description: "Detect if a printer reports as printing but draws minimal power"
  trigger:
    - platform: numeric_state
      entity_id:
        - sensor.printer_x1c_01_power
        - sensor.printer_x1c_02_power
        - sensor.printer_x1c_03_power
        - sensor.printer_x1c_04_power
        - sensor.printer_p1s_01_power
        - sensor.printer_p1s_02_power
        - sensor.printer_p1s_03_power
        - sensor.printer_a1m_01_power
        - sensor.printer_a1m_02_power
        - sensor.printer_x1e_01_power
      below: 20
      for:
        minutes: 5
  condition:
    - condition: template
      value_template: >
        {{ states(trigger.entity_id.replace('_power', '_status')) == 'printing' }}
  action:
    - service: notify.printdispatch_critical
      data:
        title: "Printer Stall Detected"
        message: >
          {{ trigger.entity_id | replace('sensor.printer_', '') | replace('_power', '') | upper }}
          shows as printing but drawing only {{ trigger.to_state.state }}W.
          Possible freeze or connection loss. Immediate inspection needed.

# Workshop temperature monitoring (important for print quality)
- id: workshop_temperature_alert
  alias: "Workshop Temperature Alert"
  description: "Alert if workshop ambient temperature exceeds safe range"
  trigger:
    - platform: numeric_state
      entity_id: sensor.workshop_temperature
      above: 35
      for:
        minutes: 10
    - platform: numeric_state
      entity_id: sensor.workshop_temperature
      below: 18
      for:
        minutes: 10
  condition: []
  action:
    - service: notify.printdispatch_ops
      data:
        title: "Workshop Temperature Alert"
        message: >
          Workshop temperature is {{ states('sensor.workshop_temperature') }}C.
          {% if states('sensor.workshop_temperature') | float > 35 %}
          High temperature may cause print quality issues (stringing, warping).
          Check AC unit and ventilation.
          {% else %}
          Low temperature may cause bed adhesion issues and warping.
          Check heater.
          {% endif %}
    - choose:
        - conditions:
            - condition: numeric_state
              entity_id: sensor.workshop_temperature
              above: 38
          sequence:
            - service: climate.set_hvac_mode
              target:
                entity_id: climate.workshop_ac
              data:
                hvac_mode: cool
            - service: climate.set_temperature
              target:
                entity_id: climate.workshop_ac
              data:
                temperature: 24

# Daily power-off sweep (safety: ensure no printers left on idle)
- id: daily_idle_printer_sweep
  alias: "Daily Idle Printer Power-Off Sweep"
  description: "At 10 PM, power off any printer that has been idle for more than 30 minutes"
  trigger:
    - platform: time
      at: "22:00:00"
  condition: []
  action:
    - repeat:
        for_each:
          - switch.printer_x1c_01
          - switch.printer_x1c_02
          - switch.printer_x1c_03
          - switch.printer_x1c_04
          - switch.printer_p1s_01
          - switch.printer_p1s_02
          - switch.printer_p1s_03
          - switch.printer_a1m_01
          - switch.printer_a1m_02
          - switch.printer_x1e_01
        sequence:
          - condition: state
            entity_id: "{{ repeat.item }}"
            state: "on"
          - condition: template
            value_template: >
              {{ states(repeat.item.replace('switch.', 'sensor.').replace(repeat.item.split('.')[-1], repeat.item.split('.')[-1] + '_status')) != 'printing' }}
          - service: switch.turn_off
            target:
              entity_id: "{{ repeat.item }}"
          - service: notify.printdispatch_ops
            data:
              title: "Idle Printer Powered Off"
              message: >
                {{ repeat.item | replace('switch.printer_', '') | upper | replace('_', '-') }}
                was idle and has been powered off during nightly sweep.
```

### 6.3 Sensor and REST Command Configuration

```yaml
# /config/configuration.yaml (relevant excerpts)

sensor:
  # Bambu Cloud status sensors (via MQTT or REST)
  - platform: rest
    name: printer_x1c_01_status
    resource: "http://{{ bambu_cloud_api }}/machines/X1C-01/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  - platform: rest
    name: printer_x1c_02_status
    resource: "http://{{ bambu_cloud_api }}/machines/X1C-02/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  - platform: rest
    name: printer_x1c_03_status
    resource: "http://{{ bambu_cloud_api }}/machines/X1C-03/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  - platform: rest
    name: printer_x1c_04_status
    resource: "http://{{ bambu_cloud_api }}/machines/X1C-04/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  - platform: rest
    name: printer_p1s_01_status
    resource: "http://{{ bambu_cloud_api }}/machines/P1S-01/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  - platform: rest
    name: printer_p1s_02_status
    resource: "http://{{ bambu_cloud_api }}/machines/P1S-02/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  - platform: rest
    name: printer_p1s_03_status
    resource: "http://{{ bambu_cloud_api }}/machines/P1S-03/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  - platform: rest
    name: printer_a1m_01_status
    resource: "http://{{ bambu_cloud_api }}/machines/A1M-01/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  - platform: rest
    name: printer_a1m_02_status
    resource: "http://{{ bambu_cloud_api }}/machines/A1M-02/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  - platform: rest
    name: printer_x1e_01_status
    resource: "http://{{ bambu_cloud_api }}/machines/X1E-01/status"
    headers:
      Authorization: "Bearer {{ bambu_cloud_token }}"
    value_template: "{{ value_json.status }}"
    scan_interval: 30

  # Workshop environment
  - platform: template
    sensors:
      workshop_temperature:
        friendly_name: "Workshop Temperature"
        unit_of_measurement: "C"
        value_template: "{{ states('sensor.workshop_temp_humidity_temperature') }}"

# Smart plug switches (Sonoff S31 via ESPHome or Tasmota)
switch:
  - platform: mqtt
    name: printer_x1c_01
    command_topic: "cmnd/printer_x1c_01/POWER"
    state_topic: "stat/printer_x1c_01/POWER"
    payload_on: "ON"
    payload_off: "OFF"

  - platform: mqtt
    name: printer_x1c_02
    command_topic: "cmnd/printer_x1c_02/POWER"
    state_topic: "stat/printer_x1c_02/POWER"
    payload_on: "ON"
    payload_off: "OFF"

  - platform: mqtt
    name: printer_x1c_03
    command_topic: "cmnd/printer_x1c_03/POWER"
    state_topic: "stat/printer_x1c_03/POWER"
    payload_on: "ON"
    payload_off: "OFF"

  - platform: mqtt
    name: printer_x1c_04
    command_topic: "cmnd/printer_x1c_04/POWER"
    state_topic: "stat/printer_x1c_04/POWER"
    payload_on: "ON"
    payload_off: "OFF"

  - platform: mqtt
    name: printer_p1s_01
    command_topic: "cmnd/printer_p1s_01/POWER"
    state_topic: "stat/printer_p1s_01/POWER"
    payload_on: "ON"
    payload_off: "OFF"

  - platform: mqtt
    name: printer_p1s_02
    command_topic: "cmnd/printer_p1s_02/POWER"
    state_topic: "stat/printer_p1s_02/POWER"
    payload_on: "ON"
    payload_off: "OFF"

  - platform: mqtt
    name: printer_p1s_03
    command_topic: "cmnd/printer_p1s_03/POWER"
    state_topic: "stat/printer_p1s_03/POWER"
    payload_on: "ON"
    payload_off: "OFF"

  - platform: mqtt
    name: printer_a1m_01
    command_topic: "cmnd/printer_a1m_01/POWER"
    state_topic: "stat/printer_a1m_01/POWER"
    payload_on: "ON"
    payload_off: "OFF"

  - platform: mqtt
    name: printer_a1m_02
    command_topic: "cmnd/printer_a1m_02/POWER"
    state_topic: "stat/printer_a1m_02/POWER"
    payload_on: "ON"
    payload_off: "OFF"

  - platform: mqtt
    name: printer_x1e_01
    command_topic: "cmnd/printer_x1e_01/POWER"
    state_topic: "stat/printer_x1e_01/POWER"
    payload_on: "ON"
    payload_off: "OFF"

# REST commands for inter-agent communication
rest_command:
  notify_qualityguard:
    url: "http://192.168.1.50:5000/api/alert"
    method: POST
    headers:
      Content-Type: "application/json"
      Authorization: "Bearer {{ obico_api_token }}"
    payload: >
      {
        "machine_id": "{{ machine_id }}",
        "alert_type": "{{ alert_type }}",
        "power_draw": "{{ power_draw }}",
        "timestamp": "{{ now().isoformat() }}"
      }

  notify_printmaster:
    url: "{{ printmaster_webhook_url }}"
    method: POST
    headers:
      Content-Type: "application/json"
    payload: >
      {
        "event": "machine_status_change",
        "machine_id": "{{ machine_id }}",
        "new_status": "{{ new_status }}",
        "reason": "{{ reason }}",
        "timestamp": "{{ now().isoformat() }}"
      }

# Notification services
notify:
  - platform: rest
    name: printdispatch_ops
    resource: "https://api.360dialog.io/v1/messages"
    method: POST
    headers:
      D360-API-KEY: !secret whatsapp_api_token
      Content-Type: "application/json"
    data:
      to: !secret operator_phone
      type: "text"
      text:
        body: "{{ title }}: {{ message }}"

  - platform: rest
    name: printdispatch_critical
    resource: "https://api.360dialog.io/v1/messages"
    method: POST
    headers:
      D360-API-KEY: !secret whatsapp_api_token
      Content-Type: "application/json"
    data:
      to: !secret critical_alert_phone
      type: "text"
      text:
        body: "{{ title }}: {{ message }}"
```

---

## 7. Metabase SQL Queries

### 7.1 Revenue Dashboard

```sql
-- Monthly Revenue with Growth Rate
SELECT
    DATE_TRUNC('month', o.created_at) AS month,
    COUNT(o.id) AS order_count,
    SUM(o.total_php) AS total_revenue,
    ROUND(AVG(o.total_php), 2) AS avg_order_value,
    ROUND(
        (SUM(o.total_php) - LAG(SUM(o.total_php)) OVER (ORDER BY DATE_TRUNC('month', o.created_at)))
        / NULLIF(LAG(SUM(o.total_php)) OVER (ORDER BY DATE_TRUNC('month', o.created_at)), 0)
        * 100,
    1) AS revenue_growth_pct
FROM orders o
WHERE o.payment_status = 'paid'
    AND o.created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '12 months')
GROUP BY DATE_TRUNC('month', o.created_at)
ORDER BY month DESC;
```

```sql
-- Revenue by Customer Tier
SELECT
    o.tier,
    COUNT(o.id) AS order_count,
    SUM(o.total_php) AS total_revenue,
    ROUND(AVG(o.total_php), 2) AS avg_order_value,
    ROUND(SUM(o.total_php) * 100.0 / SUM(SUM(o.total_php)) OVER (), 1) AS revenue_share_pct
FROM orders o
WHERE o.payment_status = 'paid'
    AND o.created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
    AND o.created_at < DATE_TRUNC('month', CURRENT_DATE)
GROUP BY o.tier
ORDER BY total_revenue DESC;
```

```sql
-- Revenue by Material Type
SELECT
    ct.material,
    COUNT(DISTINCT ct.order_id) AS order_count,
    SUM(ct.revenue_php) AS total_revenue,
    SUM(ct.grams_used) AS total_grams,
    ROUND(SUM(ct.revenue_php) / NULLIF(SUM(ct.grams_used), 0), 2) AS revenue_per_gram
FROM cost_tracking ct
WHERE ct.date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
    AND ct.date < DATE_TRUNC('month', CURRENT_DATE)
GROUP BY ct.material
ORDER BY total_revenue DESC;
```

### 7.2 Margin Analysis

```sql
-- Gross and Net Margin by Month
SELECT
    DATE_TRUNC('month', ct.date) AS month,
    SUM(ct.revenue_php) AS revenue,
    SUM(ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost) AS total_cogs,
    SUM(ct.revenue_php) - SUM(ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost) AS gross_margin,
    ROUND(
        (SUM(ct.revenue_php) - SUM(ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost))
        / NULLIF(SUM(ct.revenue_php), 0) * 100,
    1) AS gross_margin_pct,
    SUM(ct.revenue_php) - SUM(ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost) - 58000 AS net_margin,
    ROUND(
        (SUM(ct.revenue_php) - SUM(ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost) - 58000)
        / NULLIF(SUM(ct.revenue_php), 0) * 100,
    1) AS net_margin_pct
FROM cost_tracking ct
WHERE ct.date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '12 months')
GROUP BY DATE_TRUNC('month', ct.date)
ORDER BY month DESC;
```

```sql
-- Margin by Customer Tier (Current Month)
SELECT
    o.tier,
    COUNT(o.id) AS orders,
    SUM(ct.revenue_php) AS revenue,
    SUM(ct.material_cost) AS material_cost,
    SUM(ct.machine_cost) AS machine_cost,
    SUM(ct.labor_cost) AS labor_cost,
    SUM(ct.delivery_cost) AS delivery_cost,
    SUM(ct.revenue_php) - SUM(ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost) AS gross_margin,
    ROUND(
        (SUM(ct.revenue_php) - SUM(ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost))
        / NULLIF(SUM(ct.revenue_php), 0) * 100,
    1) AS gross_margin_pct
FROM cost_tracking ct
JOIN orders o ON ct.order_id = o.order_id
WHERE ct.date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
    AND ct.date < DATE_TRUNC('month', CURRENT_DATE)
GROUP BY o.tier
ORDER BY gross_margin DESC;
```

```sql
-- Orders with Margin Below 20% (Alert List)
SELECT
    ct.order_id,
    o.customer_name,
    o.tier,
    ct.material,
    ct.revenue_php,
    ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost AS total_cogs,
    ct.revenue_php - (ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost) AS gross_margin,
    ROUND(
        (ct.revenue_php - (ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost))
        / NULLIF(ct.revenue_php, 0) * 100,
    1) AS gross_margin_pct
FROM cost_tracking ct
JOIN orders o ON ct.order_id = o.order_id
WHERE ct.date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
    AND ct.date < DATE_TRUNC('month', CURRENT_DATE)
    AND (ct.revenue_php - (ct.material_cost + ct.machine_cost + ct.labor_cost + ct.delivery_cost))
        / NULLIF(ct.revenue_php, 0) * 100 < 20
ORDER BY gross_margin_pct ASC;
```

### 7.3 Machine Utilization

```sql
-- Machine Utilization Rate (Last 30 Days)
SELECT
    pj.machine_id,
    COUNT(pj.id) AS jobs_completed,
    ROUND(SUM(pj.actual_print_hours), 1) AS total_print_hours,
    ROUND(SUM(pj.actual_print_hours) / (30.0 * 16) * 100, 1) AS utilization_pct,
    ROUND(AVG(pj.actual_print_hours), 1) AS avg_job_duration_hours,
    SUM(pj.grams_used) AS total_grams_used,
    ROUND(
        SUM(ct.revenue_php) / NULLIF(SUM(pj.actual_print_hours), 0),
    2) AS revenue_per_hour
FROM print_jobs pj
LEFT JOIN cost_tracking ct ON pj.job_id = ct.job_id
WHERE pj.completed_at >= CURRENT_DATE - INTERVAL '30 days'
    AND pj.status = 'completed'
GROUP BY pj.machine_id
ORDER BY utilization_pct DESC;
```

```sql
-- Hourly Machine Activity Heatmap (for identifying peak/off-peak)
SELECT
    EXTRACT(DOW FROM pj.started_at) AS day_of_week,
    EXTRACT(HOUR FROM pj.started_at) AS hour_of_day,
    COUNT(pj.id) AS active_prints,
    COUNT(DISTINCT pj.machine_id) AS machines_in_use
FROM print_jobs pj
WHERE pj.started_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY
    EXTRACT(DOW FROM pj.started_at),
    EXTRACT(HOUR FROM pj.started_at)
ORDER BY day_of_week, hour_of_day;
```

### 7.4 Print Success Rate

```sql
-- Overall Print Success Rate by Month
SELECT
    DATE_TRUNC('month', pj.created_at) AS month,
    COUNT(pj.id) AS total_jobs,
    COUNT(CASE WHEN pj.status = 'completed' THEN 1 END) AS successful,
    COUNT(CASE WHEN pj.status = 'failed' THEN 1 END) AS failed,
    COUNT(CASE WHEN pj.status = 'cancelled' THEN 1 END) AS cancelled,
    ROUND(
        COUNT(CASE WHEN pj.status = 'completed' THEN 1 END) * 100.0
        / NULLIF(COUNT(pj.id), 0),
    1) AS success_rate_pct
FROM print_jobs pj
WHERE pj.created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '12 months')
GROUP BY DATE_TRUNC('month', pj.created_at)
ORDER BY month DESC;
```

```sql
-- Failure Analysis by Type and Machine
SELECT
    fl.machine_id,
    fl.failure_type,
    fl.severity,
    COUNT(fl.id) AS occurrences,
    ROUND(AVG(fl.confidence * 100), 1) AS avg_confidence_pct,
    ROUND(AVG(fl.layer::numeric / NULLIF(fl.total_layers, 0) * 100), 1) AS avg_failure_progress_pct,
    COUNT(CASE WHEN fl.false_positive = true THEN 1 END) AS false_positives,
    ROUND(
        COUNT(CASE WHEN fl.false_positive = true THEN 1 END) * 100.0
        / NULLIF(COUNT(fl.id), 0),
    1) AS false_positive_rate_pct
FROM failure_log fl
WHERE fl.timestamp >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY fl.machine_id, fl.failure_type, fl.severity
ORDER BY occurrences DESC;
```

```sql
-- Mean Time Between Failures (MTBF) per Machine
WITH machine_failures AS (
    SELECT
        machine_id,
        timestamp,
        LAG(timestamp) OVER (PARTITION BY machine_id ORDER BY timestamp) AS prev_failure
    FROM failure_log
    WHERE severity IN ('CRITICAL', 'MAJOR')
        AND false_positive = false
        AND timestamp >= CURRENT_DATE - INTERVAL '90 days'
)
SELECT
    machine_id,
    COUNT(*) AS failure_count,
    ROUND(
        AVG(EXTRACT(EPOCH FROM (timestamp - prev_failure)) / 3600),
    1) AS mtbf_hours,
    MIN(timestamp - prev_failure) AS shortest_interval,
    MAX(timestamp - prev_failure) AS longest_interval
FROM machine_failures
WHERE prev_failure IS NOT NULL
GROUP BY machine_id
ORDER BY mtbf_hours DESC;
```

### 7.5 Customer Acquisition Cost (CAC)

```sql
-- Monthly CAC Calculation
WITH monthly_spend AS (
    SELECT
        DATE_TRUNC('month', ms.date) AS month,
        SUM(CASE WHEN ms.channel = 'facebook_ads' THEN ms.spend_php ELSE 0 END) AS facebook_spend,
        SUM(CASE WHEN ms.channel = 'google_ads' THEN ms.spend_php ELSE 0 END) AS google_spend,
        SUM(CASE WHEN ms.channel = 'tiktok_ads' THEN ms.spend_php ELSE 0 END) AS tiktok_spend,
        SUM(ms.spend_php) AS total_ad_spend
    FROM marketing_spend ms
    WHERE ms.date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '12 months')
    GROUP BY DATE_TRUNC('month', ms.date)
),
monthly_new_customers AS (
    SELECT
        DATE_TRUNC('month', c.first_order_date) AS month,
        COUNT(c.id) AS new_customers
    FROM customers c
    WHERE c.first_order_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '12 months')
    GROUP BY DATE_TRUNC('month', c.first_order_date)
)
SELECT
    ms.month,
    ms.facebook_spend,
    ms.google_spend,
    ms.tiktok_spend,
    ms.total_ad_spend,
    COALESCE(nc.new_customers, 0) AS new_customers,
    ROUND(
        ms.total_ad_spend / NULLIF(COALESCE(nc.new_customers, 0), 0),
    2) AS cac_php,
    ROUND(
        ms.facebook_spend / NULLIF(COALESCE(nc.new_customers, 0), 0),
    2) AS cac_facebook,
    ROUND(
        ms.google_spend / NULLIF(COALESCE(nc.new_customers, 0), 0),
    2) AS cac_google
FROM monthly_spend ms
LEFT JOIN monthly_new_customers nc ON ms.month = nc.month
ORDER BY ms.month DESC;
```

```sql
-- CAC by Acquisition Channel (attributed)
SELECT
    c.acquisition_channel,
    COUNT(c.id) AS customers_acquired,
    SUM(o.total_php) AS total_first_order_revenue,
    ROUND(AVG(o.total_php), 2) AS avg_first_order_value,
    ROUND(
        SUM(ms.attributed_spend) / NULLIF(COUNT(c.id), 0),
    2) AS cac_php,
    ROUND(
        AVG(o.total_php) / NULLIF(SUM(ms.attributed_spend) / NULLIF(COUNT(c.id), 0), 0),
    1) AS first_order_roas
FROM customers c
JOIN orders o ON c.first_order_id = o.order_id
LEFT JOIN (
    SELECT
        channel,
        SUM(spend_php) AS attributed_spend
    FROM marketing_spend
    WHERE date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '3 months')
    GROUP BY channel
) ms ON c.acquisition_channel = ms.channel
WHERE c.first_order_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '3 months')
GROUP BY c.acquisition_channel
ORDER BY customers_acquired DESC;
```

### 7.6 Customer Lifetime Value (LTV)

```sql
-- LTV by Customer Tier
WITH customer_stats AS (
    SELECT
        c.id AS customer_id,
        c.tier,
        c.first_order_date,
        COUNT(o.id) AS total_orders,
        SUM(o.total_php) AS total_revenue,
        MAX(o.created_at) AS last_order_date,
        EXTRACT(MONTH FROM AGE(MAX(o.created_at), c.first_order_date)) AS customer_lifetime_months
    FROM customers c
    JOIN orders o ON c.id = o.customer_id
    WHERE o.payment_status = 'paid'
    GROUP BY c.id, c.tier, c.first_order_date
)
SELECT
    tier,
    COUNT(customer_id) AS total_customers,
    ROUND(AVG(total_orders), 1) AS avg_orders_per_customer,
    ROUND(AVG(total_revenue), 2) AS avg_ltv_php,
    ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY total_revenue), 2) AS median_ltv_php,
    ROUND(MAX(total_revenue), 2) AS max_ltv_php,
    ROUND(AVG(total_revenue / NULLIF(GREATEST(customer_lifetime_months, 1), 0)), 2) AS avg_monthly_value_php,
    ROUND(AVG(customer_lifetime_months), 1) AS avg_lifetime_months,
    ROUND(
        COUNT(CASE WHEN total_orders > 1 THEN 1 END) * 100.0 / NULLIF(COUNT(customer_id), 0),
    1) AS repeat_purchase_rate_pct
FROM customer_stats
GROUP BY tier
ORDER BY avg_ltv_php DESC;
```

```sql
-- Cohort-Based LTV (by first order month)
WITH cohort AS (
    SELECT
        c.id AS customer_id,
        DATE_TRUNC('month', c.first_order_date) AS cohort_month
    FROM customers c
    WHERE c.first_order_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '12 months')
),
cohort_revenue AS (
    SELECT
        co.cohort_month,
        EXTRACT(MONTH FROM AGE(DATE_TRUNC('month', o.created_at), co.cohort_month)) AS months_since_first,
        COUNT(DISTINCT co.customer_id) AS active_customers,
        SUM(o.total_php) AS revenue
    FROM cohort co
    JOIN orders o ON co.customer_id = o.customer_id
    WHERE o.payment_status = 'paid'
    GROUP BY co.cohort_month, EXTRACT(MONTH FROM AGE(DATE_TRUNC('month', o.created_at), co.cohort_month))
)
SELECT
    TO_CHAR(cohort_month, 'YYYY-MM') AS cohort,
    months_since_first,
    active_customers,
    revenue AS period_revenue,
    SUM(revenue) OVER (PARTITION BY cohort_month ORDER BY months_since_first) AS cumulative_revenue,
    ROUND(
        SUM(revenue) OVER (PARTITION BY cohort_month ORDER BY months_since_first)
        / NULLIF(FIRST_VALUE(active_customers) OVER (PARTITION BY cohort_month ORDER BY months_since_first), 0),
    2) AS cumulative_ltv_per_customer
FROM cohort_revenue
ORDER BY cohort_month DESC, months_since_first ASC;
```

```sql
-- LTV to CAC Ratio (unit economics health check)
WITH ltv AS (
    SELECT
        c.tier,
        ROUND(AVG(customer_total.total_revenue), 2) AS avg_ltv
    FROM customers c
    JOIN (
        SELECT customer_id, SUM(total_php) AS total_revenue
        FROM orders
        WHERE payment_status = 'paid'
        GROUP BY customer_id
    ) customer_total ON c.id = customer_total.customer_id
    GROUP BY c.tier
),
cac AS (
    SELECT
        c.tier,
        ROUND(
            SUM(ms.spend_php) / NULLIF(COUNT(DISTINCT c.id), 0),
        2) AS avg_cac
    FROM customers c
    CROSS JOIN (
        SELECT SUM(spend_php) AS spend_php
        FROM marketing_spend
        WHERE date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '6 months')
    ) ms
    WHERE c.first_order_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '6 months')
    GROUP BY c.tier
)
SELECT
    l.tier,
    l.avg_ltv AS ltv_php,
    c.avg_cac AS cac_php,
    ROUND(l.avg_ltv / NULLIF(c.avg_cac, 0), 1) AS ltv_cac_ratio,
    CASE
        WHEN l.avg_ltv / NULLIF(c.avg_cac, 0) >= 3 THEN 'HEALTHY'
        WHEN l.avg_ltv / NULLIF(c.avg_cac, 0) >= 2 THEN 'ACCEPTABLE'
        WHEN l.avg_ltv / NULLIF(c.avg_cac, 0) >= 1 THEN 'AT RISK'
        ELSE 'UNPROFITABLE'
    END AS health_status
FROM ltv l
JOIN cac c ON l.tier = c.tier
ORDER BY ltv_cac_ratio DESC;
```

### 7.7 Executive Summary Dashboard Query

```sql
-- Single-query executive summary for dashboard header cards
SELECT
    -- Revenue
    (SELECT SUM(total_php) FROM orders
     WHERE payment_status = 'paid'
       AND created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
       AND created_at < DATE_TRUNC('month', CURRENT_DATE)
    ) AS last_month_revenue,

    -- Order count
    (SELECT COUNT(*) FROM orders
     WHERE payment_status = 'paid'
       AND created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
       AND created_at < DATE_TRUNC('month', CURRENT_DATE)
    ) AS last_month_orders,

    -- Gross margin %
    (SELECT ROUND(
        (SUM(revenue_php) - SUM(material_cost + machine_cost + labor_cost + delivery_cost))
        / NULLIF(SUM(revenue_php), 0) * 100, 1)
     FROM cost_tracking
     WHERE date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
       AND date < DATE_TRUNC('month', CURRENT_DATE)
    ) AS last_month_gross_margin_pct,

    -- Machine utilization %
    (SELECT ROUND(SUM(actual_print_hours) / (10.0 * 16 * 30) * 100, 1)
     FROM print_jobs
     WHERE completed_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
       AND completed_at < DATE_TRUNC('month', CURRENT_DATE)
       AND status = 'completed'
    ) AS last_month_utilization_pct,

    -- Print success rate %
    (SELECT ROUND(
        COUNT(CASE WHEN status = 'completed' THEN 1 END) * 100.0
        / NULLIF(COUNT(*), 0), 1)
     FROM print_jobs
     WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
       AND created_at < DATE_TRUNC('month', CURRENT_DATE)
    ) AS last_month_success_rate_pct,

    -- Active customers
    (SELECT COUNT(DISTINCT customer_id) FROM orders
     WHERE payment_status = 'paid'
       AND created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
       AND created_at < DATE_TRUNC('month', CURRENT_DATE)
    ) AS last_month_active_customers,

    -- New customers
    (SELECT COUNT(*) FROM customers
     WHERE first_order_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
       AND first_order_date < DATE_TRUNC('month', CURRENT_DATE)
    ) AS last_month_new_customers,

    -- Google review rating
    (SELECT ROUND(AVG(rating), 1) FROM google_reviews
     WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
    ) AS rolling_90day_review_avg;
```

---

## Appendix: Database Schema Reference

The SQL queries above assume the following PostgreSQL table structure (synced from Airtable via ETL or direct Airtable-Postgres sync):

```sql
-- Core tables
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    tier VARCHAR(20) DEFAULT 'CONSUMER',
    acquisition_channel VARCHAR(50),
    first_order_date TIMESTAMP,
    first_order_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50) UNIQUE NOT NULL,
    woocommerce_id INTEGER,
    customer_id INTEGER REFERENCES customers(id),
    customer_name VARCHAR(255),
    tier VARCHAR(20),
    total_php DECIMAL(10,2),
    payment_status VARCHAR(20),
    payment_method VARCHAR(50),
    status VARCHAR(30),
    express BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP
);

CREATE TABLE print_jobs (
    id SERIAL PRIMARY KEY,
    job_id VARCHAR(50) UNIQUE NOT NULL,
    order_id VARCHAR(50) REFERENCES orders(order_id),
    machine_id VARCHAR(20) NOT NULL,
    material VARCHAR(30),
    grams_used DECIMAL(8,2),
    estimated_print_hours DECIMAL(6,2),
    actual_print_hours DECIMAL(6,2),
    status VARCHAR(20),
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cost_tracking (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50) REFERENCES orders(order_id),
    job_id VARCHAR(50),
    material VARCHAR(30),
    revenue_php DECIMAL(10,2),
    material_cost DECIMAL(10,2),
    machine_cost DECIMAL(10,2),
    labor_cost DECIMAL(10,2),
    delivery_cost DECIMAL(10,2),
    grams_used DECIMAL(8,2),
    print_hours DECIMAL(6,2),
    date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE failure_log (
    id SERIAL PRIMARY KEY,
    machine_id VARCHAR(20) NOT NULL,
    job_id VARCHAR(50),
    failure_type VARCHAR(50),
    severity VARCHAR(20),
    confidence DECIMAL(4,3),
    layer INTEGER,
    total_layers INTEGER,
    frame_url TEXT,
    action_taken TEXT,
    false_positive BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP DEFAULT NOW()
);

CREATE TABLE deliveries (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50) REFERENCES orders(order_id),
    carrier VARCHAR(30),
    vehicle_type VARCHAR(20),
    tracking_url TEXT,
    cost_php DECIMAL(8,2),
    status VARCHAR(30),
    booked_at TIMESTAMP,
    picked_up_at TIMESTAMP,
    delivered_at TIMESTAMP
);

CREATE TABLE marketing_spend (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    channel VARCHAR(50) NOT NULL,
    spend_php DECIMAL(10,2),
    impressions INTEGER,
    clicks INTEGER,
    conversions INTEGER
);

CREATE TABLE google_reviews (
    id SERIAL PRIMARY KEY,
    reviewer_name VARCHAR(255),
    rating INTEGER,
    text TEXT,
    response_text TEXT,
    responded_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for query performance
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_tier ON orders(tier);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_print_jobs_machine_id ON print_jobs(machine_id);
CREATE INDEX idx_print_jobs_completed_at ON print_jobs(completed_at);
CREATE INDEX idx_print_jobs_status ON print_jobs(status);
CREATE INDEX idx_cost_tracking_date ON cost_tracking(date);
CREATE INDEX idx_cost_tracking_order_id ON cost_tracking(order_id);
CREATE INDEX idx_failure_log_machine_id ON failure_log(machine_id);
CREATE INDEX idx_failure_log_timestamp ON failure_log(timestamp);
CREATE INDEX idx_failure_log_severity ON failure_log(severity);
CREATE INDEX idx_deliveries_order_id ON deliveries(order_id);
CREATE INDEX idx_marketing_spend_date ON marketing_spend(date);
CREATE INDEX idx_marketing_spend_channel ON marketing_spend(channel);
CREATE INDEX idx_customers_first_order_date ON customers(first_order_date);
CREATE INDEX idx_customers_tier ON customers(tier);
```

---

*Document generated: 2026-03-31 | PrintDispatch Philippines | Confidential*

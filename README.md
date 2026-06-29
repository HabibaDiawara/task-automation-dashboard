# TaskFlow — Enterprise Task Automation Dashboard

TaskFlow is a full-stack platform for managing operational tasks, automated schedules, and event-driven automation rules. It replaces fragmented spreadsheets, cron scripts, and manual handoffs with a centralized system that provides real-time visibility, audit trails, and scalable execution via background job queues.

## Business Problem

Modern operations teams run dozens of recurring workflows—report generation, data syncs, compliance checks, SLA monitoring—across disconnected tools. This creates:

| Pain Point | Impact |
|---|---|
| **Manual scheduling** | Engineers maintain brittle cron jobs with no UI, logging, or ownership |
| **No single source of truth** | Task status lives in email, Slack, and spreadsheets |
| **Failed runs go unnoticed** | No alerting, retry logic, or execution history |
| **Compliance gaps** | No audit trail for who changed what and when |
| **Scaling bottlenecks** | Synchronous execution blocks requests under load |

TaskFlow addresses these by providing a unified dashboard, queue-backed execution, flexible scheduling (hourly → cron), and enterprise patterns (UUID primary keys, soft deletes, audit logs, API-first design).

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                     Next.js Frontend (App Router)                   │
│  Dashboard │ Tasks │ Schedules │ Automation │ Sanctum Token Auth    │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ REST API (JSON)  /api/v1/*
┌──────────────────────────────▼──────────────────────────────────────┐
│                     Laravel 13 API Layer                            │
│  Controllers → Form Requests → Services → Models → Resources        │
└───────┬──────────────────────────────┬──────────────────────────────┘
        │                              │
        ▼                              ▼
┌───────────────┐              ┌───────────────────┐
│  MySQL DB     │              │  Queue (database) │
│  tasks        │              │  ExecuteTaskJob   │
│  schedules    │              └─────────┬─────────┘
│  executions   │                        │
│  audit_logs   │              ┌─────────▼─────────┐
│  automation   │              │  Scheduler (cron) │
└───────────────┘              │  schedules:process│
                               └───────────────────┘
```

### Backend (Laravel)

| Layer | Responsibility |
|---|---|
| **Enums** | Type-safe status, priority, frequency, trigger values |
| **Models** | UUID tasks/schedules, Eloquent relationships, soft deletes |
| **Services** | `TaskService`, `ScheduleService`, `ScheduleCalculator`, `DashboardService`, `AuditService` |
| **Jobs** | `ExecuteTaskJob` — async execution with retries |
| **Scheduler** | `schedules:process-due` runs every minute via `routes/console.php` |
| **API** | Versioned REST under `/api/v1`, Sanctum bearer token auth |

### Frontend (Next.js)

| Route | Purpose |
|---|---|
| `/login` | Authentication |
| `/` | Operations dashboard with KPIs and recent executions |
| `/tasks` | CRUD, manual execution, priority management |
| `/schedules` | View active schedules and next run times |
| `/automation` | Automation rules overview |

### Database Schema

```
users ──┬── tasks (uuid, status, priority, soft deletes)
        │     ├── schedules (frequency, cron, next_run_at)
        │     ├── task_executions (status, duration, output)
        │     └── tags (many-to-many)
        ├── automation_rules (conditions, actions, triggers)
        └── audit_logs (polymorphic change tracking)
```

**Key design decisions:**

- **UUIDs** on tasks/schedules for safe distributed ID generation
- **Composite indexes** on `(user_id, status)`, `(is_active, next_run_at)` for query performance at scale
- **JSON columns** for flexible metadata, automation conditions/actions
- **Queue-backed execution** decouples HTTP from long-running work
- **Audit logs** capture create/update/delete with before/after snapshots

## ROI

| Metric | Before TaskFlow | With TaskFlow | Estimated Savings |
|---|---|---|---|
| Time to onboard a new scheduled job | 2–4 hours (cron + deploy) | 5 minutes (API/UI) | **~95% faster** |
| Mean time to detect failed jobs | Hours (manual checks) | Minutes (dashboard + rules) | **~80% reduction** |
| Engineer hours on ops reporting | 8 hrs/week | 2 hrs/week | **~$15K–$25K/year** (per team) |
| Compliance audit prep | Days of log gathering | Instant audit trail export | **~70% faster** |
| Incident rate from missed schedules | 3–5/month | <1/month | **Fewer SLA breaches** |

*Assumes a 5-person ops/engineering team at $75–$100/hr fully loaded cost.*

## Quick Start

### Prerequisites

- PHP 8.3+, Composer
- Node.js 20+, npm
- MySQL 8+ (XAMPP or standalone)
- XAMPP users: start Apache is optional; use `php artisan serve` for the API

### 1. Backend Setup

```bash
# From project root
cp .env.example .env
composer install
php artisan key:generate

# Configure MySQL in .env (default: task_automation_dashboard)
php artisan migrate --seed
```

**Demo credentials** (created by seeder):

- Email: `admin@taskflow.local`
- Password: `password`

### 2. Start Laravel Services

Run in separate terminals:

```bash
# API server
php artisan serve

# Queue worker (required for task execution)
php artisan queue:work

# Scheduler (required for automated schedules)
php artisan schedule:work
```

### 3. Frontend Setup

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with the demo account.

## API Reference

All endpoints require `Authorization: Bearer {token}` except auth routes.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Obtain API token |
| `POST` | `/api/v1/auth/register` | Register new user |
| `GET` | `/api/v1/dashboard` | KPIs, status breakdown, recent executions |
| `GET/POST` | `/api/v1/tasks` | List/create tasks |
| `POST` | `/api/v1/tasks/{id}/execute` | Queue manual execution |
| `GET/POST` | `/api/v1/schedules` | List/create schedules |
| `GET/POST` | `/api/v1/automation-rules` | List/create automation rules |
| `GET/POST` | `/api/v1/tags` | List/create tags |

### Example: Create a Scheduled Task

```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@taskflow.local","password":"password"}' \
  | jq -r '.token')

# Create task
TASK_ID=$(curl -s -X POST http://localhost:8000/api/v1/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Nightly Backup","priority":"high","status":"pending"}' \
  | jq -r '.id')

# Attach daily schedule
curl -s -X POST http://localhost:8000/api/v1/schedules \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"task_id\":\"$TASK_ID\",\"name\":\"Nightly 2AM\",\"frequency_type\":\"daily\",\"starts_at\":\"$(date -u +%Y-%m-%dT02:00:00Z)\"}"
```

## Project Structure

```
task-automation-dashboard/
├── app/
│   ├── Console/Commands/     # schedules:process-due
│   ├── Enums/                # TaskStatus, ScheduleFrequency, etc.
│   ├── Http/Controllers/Api/ # REST controllers
│   ├── Http/Requests/        # Validation
│   ├── Http/Resources/       # JSON transformers
│   ├── Jobs/                 # ExecuteTaskJob
│   ├── Models/               # Eloquent models
│   └── Services/             # Business logic
├── database/migrations/      # Schema definitions
├── database/seeders/         # Demo data
├── routes/api.php            # API routes (v1)
├── frontend/                 # Next.js App Router UI
│   └── src/
│       ├── app/              # Pages & layouts
│       ├── components/       # UI components
│       └── lib/              # API client, auth, types
└── README.md
```

## Scaling Considerations

1. **Queue driver**: Switch `QUEUE_CONNECTION` from `database` to `redis` for higher throughput
2. **Scheduler**: Use a single `schedule:work` or system cron (`* * * * * php artisan schedule:run`) in production
3. **Horizontal scaling**: Stateless API + shared MySQL + Redis queue supports multiple workers
4. **Read replicas**: Dashboard metrics queries can target a read replica
5. **Partitioning**: `task_executions` table is append-heavy; partition by month at scale

## Testing

```bash
php artisan test
cd frontend && npm run build
```

## License

MIT

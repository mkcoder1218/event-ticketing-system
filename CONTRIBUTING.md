# EVENT TICKETING SYSTEM — Development Guidelines

Welcome to the **Event Ticketing System** project.

This document is the authoritative **Development & Contribution Guidelines** for the entire repository. These rules apply to all contributors, including human developers and AI coding agents.

Before implementing, modifying, reviewing, or refactoring code, read and follow these guidelines.

> **Golden Rule:** Prefer the smallest correct, secure, maintainable change that fits the existing architecture. Reuse existing functionality, preserve unrelated behavior, and avoid unnecessary complexity or speculative refactoring.

---

# 1. Project Overview

The Event Ticketing System is a full-stack application for event publishing, ticket purchasing, payment simulation, ticket management, and event admission.

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Python, Django, Django REST Framework |
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Database | PostgreSQL |
| Authentication | JWT (SimpleJWT) |
| Data Fetching | TanStack Query |
| HTTP Client | Axios |
| Forms | React Hook Form |
| Validation | Zod |
| Styling | Tailwind CSS |
| Deployment | Docker Compose |

Follow the existing repository configuration and pinned dependency versions. Do not introduce alternative frameworks or libraries without a clear requirement.

## User Roles

The application supports three roles:

- **Organizer:** Creates, publishes, and manages events; monitors sales and attendance.
- **Attendee:** Browses published events, purchases tickets, and accesses issued tickets.
- **Door Staff:** Validates tickets and processes event admissions.

The backend is the authoritative source for identity, permissions, ownership, inventory, payment outcomes, and admission decisions.

## Critical Business Invariants

These requirements are non-negotiable:

1. **No overselling:** Confirmed ticket issuance must never exceed event capacity.
2. **Single admission:** A ticket can only be admitted once.
3. **Resource authorization:** Users must only access resources they are authorized to access.
4. **Server-authoritative transactions:** Ticket prices, totals, payment outcomes, ownership, and inventory must never be trusted from client-provided values.
5. **Atomic operations:** Financial and admission state transitions must preserve database consistency, including under concurrent requests.

Every implementation must preserve these invariants.

---

# 2. Repository Architecture

Follow the actual repository structure and existing conventions. Do not reorganize the repository without a concrete architectural requirement.

The current high-level structure is:

```text
event-ticketing-system/
├── backend/
│   ├── config/
│   ├── apps/
│   │   ├── accounts/
│   │   ├── events/
│   │   ├── tickets/
│   │   └── checkins/
│   ├── manage.py
│   └── ...
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── styles/
│   │   └── types/
│   ├── package.json
│   └── ...
│
├── requirements.txt
├── docker-compose.yml
├── .gitignore
└── README.md
```

This is a conceptual overview. Follow the actual checked-in structure if it differs.

## Backend Architecture

The backend follows a modular Django application structure.

Responsibilities should remain separated:

- `models.py`: Database models and persistence constraints.
- `serializers.py`: Input validation and API representation.
- `views.py`: HTTP handling, permissions, and request orchestration.
- `services.py` or feature-specific service modules: Business operations and transaction coordination.
- `permissions.py`: Reusable authorization rules.
- `urls.py`: Endpoint registration.
- `tests.py` or appropriately organized test modules: Automated tests.

Do not force every responsibility into separate files if the existing implementation does not require it.

Views should remain thin. Business-critical operations should be implemented in appropriate service functions rather than duplicated across views.

## Frontend Architecture

Use a feature-oriented architecture.

- `app/`: Application initialization, routing, providers, and layouts.
- `components/`: Shared presentation components.
- `features/`: Business functionality grouped by feature.
- `hooks/`: Reusable application-wide React hooks.
- `lib/`: Infrastructure, API client, utilities, and constants.
- `types/`: Shared application and API types.
- `styles/`: Global styles and design-system foundations.

Feature-specific API calls, components, hooks, validation schemas, and types should remain inside their feature when appropriate.

Do not move feature-specific functionality into global folders merely to make the structure uniform.

Do not create empty folders, unnecessary barrel files, or abstractions without a meaningful use case.

---

# 3. Development Commands

Use the commands and package versions established by the repository.

## Backend

Activate the existing virtual environment:

```powershell
.\.venv\Scripts\Activate.ps1
```

Run the development server:

```powershell
python backend/manage.py runserver
```

Run the complete backend test suite:

```powershell
python backend/manage.py test apps.accounts apps.events apps.tickets apps.checkins
```

Run a specific application test suite:

```powershell
python backend/manage.py test apps.accounts
```

Check Django configuration:

```powershell
python backend/manage.py check
```

Check migration consistency:

```powershell
python backend/manage.py makemigrations --check --dry-run
```

Create migrations when the database schema genuinely changes:

```powershell
python backend/manage.py makemigrations
```

Apply migrations:

```powershell
python backend/manage.py migrate
```

## Frontend

Run commands from `frontend/`:

```powershell
npm install
npm run dev
npm run lint
npm run build
```

Use `npm ci` when installing dependencies from the committed lockfile in a clean environment.

Do not invent commands that are not configured in the relevant `package.json`.

## Docker

Docker Compose is the required container orchestration approach for delivery.

Before using Docker commands, inspect the actual Compose configuration.

Typical commands:

```bash
docker compose up --build
docker compose down
docker compose ps
docker compose logs
```

Do not assume Docker is installed or running in every development environment.

---

# 4. Separation of Concerns

Keep responsibilities separated.

Avoid unnecessarily mixing:

- Database models
- API serializers
- HTTP request handling
- Business logic
- Database transactions
- Authentication and authorization
- API communication
- React components
- Hooks and state management
- Validation schemas
- Constants
- Types and interfaces
- Data transformation
- UI presentation

Place each responsibility in the appropriate existing module.

Keep closely related functionality together when that improves maintainability.

Do not create files solely to satisfy an arbitrary organizational preference.

---

# 5. Modularity and File Size

Keep files reasonably small and focused.

- Target: **300 lines or fewer per file**.
- Files exceeding 300 lines should be reviewed for possible decomposition.
- The limit is a review threshold, not an absolute requirement.
- Do not split code artificially.
- Components, views, and services should have clear responsibilities.
- Avoid large files containing unrelated business operations.

Decomposition should improve readability, maintainability, reuse, or testability.

---

# 6. Reusability

Before implementing new functionality:

1. Inspect existing modules and abstractions.
2. Search for equivalent functionality.
3. Reuse existing components, services, hooks, utilities, and types where appropriate.
4. Extract shared behavior when meaningful duplication exists.
5. Keep genuinely feature-specific behavior local.

Avoid premature abstraction.

Do not maintain multiple implementations of the same business rule without a concrete reason.

---

# 7. Consistency

Follow existing conventions for:

- Naming
- Folder structure
- Imports
- Exports
- API endpoints
- Serializer patterns
- Service organization
- Permissions
- React components
- Hooks
- State management
- Query keys
- Error handling
- Validation
- Styling
- Testing
- Documentation

Do not introduce new patterns when an established project pattern already solves the problem.

Consistency is preferred over personal coding preferences.

---

# 8. Type Safety and Validation

## Backend

- Use explicit Django model and serializer definitions.
- Validate untrusted request data at the API boundary.
- Use appropriate Django and DRF validation mechanisms.
- Avoid trusting client-provided values for security-sensitive operations.
- Preserve database-level integrity constraints.
- Do not bypass validation for convenience.

## Frontend

- Maintain strict TypeScript.
- Avoid `any` unless genuinely necessary and justified.
- Do not suppress TypeScript errors without understanding the underlying issue.
- Reuse existing API types.
- Keep request and response types consistent with backend contracts.
- Use Zod for appropriate client-side validation.
- Do not use unsafe type assertions to hide actual type problems.

Frontend validation improves usability; it does not replace backend validation.

---

# 9. Database and Data Integrity

PostgreSQL is the authoritative persistence layer.

- Reuse existing models and relationships where appropriate.
- Preserve database constraints.
- Use migrations for schema changes.
- Never manually edit generated migration artifacts after creation without understanding the consequences.
- Consider indexes, uniqueness, nullability, foreign keys, and deletion behavior.
- Avoid unnecessary queries and N+1 query patterns.
- Use appropriate transaction boundaries.
- Do not expose internal database models directly when a dedicated API contract is appropriate.

Database changes must preserve existing data integrity.

## Transaction Requirements

Use `transaction.atomic()` for operations requiring all-or-nothing behavior.

Use `select_for_update()` or an appropriate database-level concurrency mechanism when multiple requests could modify the same critical resource.

Application-level checks alone are insufficient for concurrency-sensitive invariants.

Do not catch broad database exceptions when a specific constraint or failure can be identified.

---

# 10. Ticket Inventory and Concurrency

Ticket inventory is a critical business concern.

The system must never issue more tickets than the event's configured capacity.

- Calculate availability using authoritative persisted ticket issuance data.
- Do not trust frontend inventory values.
- Coordinate capacity changes with ticket issuance.
- Prevent capacity from being reduced below the number of already-issued tickets.
- Handle concurrent purchases safely.
- Recheck availability during payment processing, not only purchase creation.
- Ensure ticket issuance and purchase status transitions are atomic.
- Avoid race conditions between event updates and purchase processing.

Pending purchases must not be treated as confirmed ticket issuance unless an explicit reservation mechanism is implemented.

Any change to inventory or purchase processing must include appropriate concurrency tests.

---

# 11. Payments and Purchase Processing

Payments are simulated in this assessment.

Nevertheless, the implementation must maintain transaction correctness.

- Calculate unit prices and totals on the server.
- Preserve the purchased unit-price snapshot.
- Never accept a client-provided payment outcome as authoritative without validating the allowed simulation contract.
- Prevent duplicate payment processing from issuing duplicate tickets.
- Use appropriate transaction boundaries and database constraints.
- Maintain consistent purchase, payment-attempt, and ticket states.
- Preserve financial and transaction history.
- Handle failed payments without issuing tickets.
- Prevent unauthorized access to another attendee's purchase.

Do not introduce a real payment gateway unless explicitly required.

---

# 12. Ticket Admission and Check-ins

Admission must be single-use.

- Only Door Staff may perform admission checks.
- Validate ticket identifiers on the backend.
- Do not trust client-side ticket validity.
- Record the authorized staff member and admission timestamp.
- Ensure concurrent admission requests cannot admit the same ticket twice.
- Use database constraints as a final integrity safeguard.
- Return clear and consistent API outcomes for admitted, already-used, invalid, and unauthorized tickets.
- Do not expose unnecessary personal or internal data in admission responses.

The backend admission decision is authoritative.

Frontend scanning or manual-entry interfaces must never independently determine admission validity.

---

# 13. Authentication and Authorization

Authentication uses JWT through Django REST Framework and SimpleJWT.

- Validate tokens through the backend authentication mechanism.
- Use the authenticated user identity from the request context.
- Enforce role and ownership permissions on the backend.
- Never trust a role supplied by the client.
- Do not expose passwords, access tokens, refresh tokens, or other credentials.
- Handle expired and invalid tokens consistently.
- Clear local authentication state when the session cannot be restored.
- Do not log credentials or tokens.
- Protect organizer, attendee, and Door Staff resources according to their intended roles.

Frontend route guards are for navigation and user experience only. They are not security boundaries.

Every protected API operation must enforce authorization on the backend.

---

# 14. API Architecture and Contracts

The Django REST Framework API is the contract between backend and frontend.

- Use the existing API client.
- Keep API request logic out of large presentation components.
- Use serializers for request validation and response representation.
- Use services for appropriate business operations.
- Use correct HTTP methods and status codes.
- Keep response structures predictable.
- Avoid leaking internal exception messages.
- Maintain consistent error handling.
- Update all affected frontend consumers when an API contract changes.
- Do not silently break existing API contracts.
- Do not duplicate endpoint definitions or request logic unnecessarily.

Security-sensitive decisions must always be enforced by the backend.

---

# 15. React Components and Pages

Components should have clear responsibilities.

Avoid components that simultaneously handle:

- Complex UI
- API implementation
- Business rules
- Data transformation
- Form validation
- Unrelated state management

Extract functionality when doing so improves readability, testability, or reuse.

Pages should primarily orchestrate:

```text
Page
├── Layout
├── Feature Components
├── Hooks
└── API/Data Abstractions
```

Do not create excessively small components or unnecessary abstractions.

Preserve existing UI and behavior unless the requested task explicitly requires changes.

---

# 16. Hooks and State Management

- Use custom hooks for reusable React-specific behavior.
- Keep hooks focused.
- Do not put ordinary utility functions inside hooks unnecessarily.
- Follow the existing TanStack Query data-fetching conventions.
- Avoid duplicating server state in local component state without a reason.
- Use consistent query keys and cache invalidation.
- Handle asynchronous state transitions carefully.
- Avoid stale state and unnecessary re-renders.

Use the simplest existing state-management approach that meets the requirement.

---

# 17. API Services and Data Fetching

- Reuse the existing Axios client.
- Keep API operations in appropriate feature API modules.
- Use TanStack Query for server-state management where appropriate.
- Handle loading, empty, success, and error states.
- Avoid unnecessary duplicate requests.
- Avoid bypassing shared interceptors or error handling.
- Keep authentication refresh logic centralized.
- Prevent refresh loops and duplicate concurrent refresh operations.

Do not introduce another HTTP client or data-fetching library without a clear reason.

---

# 18. UI, Accessibility, and Responsive Design

Maintain visual and interaction consistency.

- Reuse existing UI components and design tokens.
- Preserve established typography, spacing, colors, borders, radii, and shadows.
- Avoid arbitrary styling values when existing conventions apply.
- Use semantic HTML.
- Provide accessible labels and keyboard interaction.
- Maintain visible focus states.
- Use appropriate ARIA attributes when necessary.
- Maintain meaningful loading, empty, error, and success states.
- Follow existing responsive breakpoints.
- Ensure desktop, tablet, and mobile usability where applicable.

Do not redesign unrelated pages or change established UI behavior without explicit authorization.

---

# 19. Error Handling and Logging

- Handle expected errors explicitly.
- Do not silently swallow exceptions.
- Avoid exposing stack traces, database errors, secrets, or infrastructure details to users.
- Preserve useful diagnostic information through appropriate development and server logging.
- Do not log passwords, tokens, or sensitive personal data.
- Return predictable API error responses.
- Distinguish validation, authentication, authorization, conflict, and unexpected server errors.

Use the existing error-handling strategy rather than introducing inconsistent patterns.

---

# 20. Constants and Configuration

Do not scatter repeated magic values.

Extract appropriate values such as:

- API endpoints
- Route paths
- Status values
- Query keys
- Pagination limits
- Timeouts
- Validation limits
- Configuration values

Keep constants close to their domain unless genuinely shared.

Use environment variables for environment-specific configuration.

- Never commit real credentials.
- Keep `.env.example` files free of secrets.
- Do not hardcode production URLs or credentials.
- Validate required configuration where appropriate.
- Keep development and production configuration distinct.

---

# 21. Mock and Sample Data

- Keep sample data separate from production logic.
- Do not use mock data to conceal incomplete functionality.
- Clearly identify demo accounts and sample records.
- Use deterministic seed data where appropriate.
- Avoid committing real personal information.
- Remove temporary mocks when actual API integration is complete.

Sample data should support evaluation and local development without weakening production behavior.

---

# 22. Dependencies and Security

Before adding a dependency:

1. Check whether existing dependencies already solve the problem.
2. Prefer established libraries already in the repository.
3. Avoid dependencies for trivial functionality.
4. Consider security, maintenance, bundle size, and compatibility.
5. Follow the existing lockfile and package-management conventions.

Security requirements:

- Never commit secrets or credentials.
- Validate all untrusted inputs.
- Enforce permissions server-side.
- Apply least privilege.
- Protect against unauthorized resource access.
- Preserve CSRF, CORS, authentication, and other security controls.
- Do not disable security checks to simplify development.
- Do not expose internal system details through API errors.

---

# 23. Performance

Avoid unnecessary performance regressions.

- Avoid unnecessary React renders.
- Avoid duplicate API requests.
- Use appropriate query caching.
- Avoid N+1 database queries.
- Use database indexes where justified.
- Avoid fetching unnecessary data.
- Keep expensive computations out of frequently executed render paths.
- Optimize large lists and assets where meaningful.

Prefer straightforward, maintainable solutions over premature optimization.

---

# 24. Testing

Tests are required for critical business behavior.

## Backend Testing Priorities

At minimum, preserve and test:

- Registration and authentication.
- Role-based permissions.
- Resource ownership.
- Event publication and visibility.
- Event capacity constraints.
- Concurrent purchase processing.
- Payment success and failure.
- Duplicate payment prevention.
- Ticket issuance correctness.
- Ticket ownership.
- Single-use admission.
- Concurrent check-in attempts.
- Invalid and unauthorized requests.

Use PostgreSQL-backed tests for behavior that depends on PostgreSQL locking, constraints, or transaction semantics.

Do not substitute SQLite tests for PostgreSQL concurrency verification.

## Frontend Testing Priorities

Test important user-facing behavior where practical:

- Authentication and session restoration.
- Role-based route protection.
- Form validation.
- API error handling.
- Purchase flows.
- Ticket display.
- Admission interface behavior.

Use existing testing infrastructure. Do not add a testing framework without first checking whether one already exists.

Tests must be deterministic and must not depend on real external payment services.

---

# 25. Documentation

Keep documentation accurate and aligned with the implementation.

Update relevant documentation when changing:

- API contracts
- Environment variables
- Setup commands
- Database configuration
- Application architecture
- Testing procedures
- Deployment configuration
- Known limitations

The README must explain:

- Project overview
- Architecture and technology stack
- Local setup
- Environment configuration
- Database and migrations
- Sample accounts and roles
- Running backend and frontend
- Running tests
- Docker Compose usage
- Architectural decisions
- Known limitations and unfinished work
- Enterprise-readiness priorities

Do not document commands or capabilities that do not exist.

---

# 26. Changes Must Be Scoped

Only modify files necessary for the requested task.

Do not:

- Redesign unrelated UI.
- Change unrelated business logic.
- Rename unrelated files.
- Reorganize unrelated folders.
- Upgrade unrelated dependencies.
- Rewrite working modules without justification.
- Change API contracts unnecessarily.
- Remove existing tests.
- Introduce unrelated features.
- Modify production configuration without a requirement.

Preserve existing behavior unless the task explicitly requires changing it.

---

# 27. No Speculative Refactoring

Do not refactor code merely because another approach appears preferable.

- Implement the requested change first.
- Refactor only when it directly improves correctness, maintainability, reuse, or safety.
- Avoid unnecessary architectural changes.
- Avoid premature abstraction.
- Avoid extracting modules without a meaningful responsibility.
- Avoid introducing additional dependencies without justification.

The goal is to improve the project without increasing complexity unnecessarily.

---

# 28. Git and Change Discipline

Keep changes focused, reviewable, and traceable.

- Inspect Git status before starting.
- Do not overwrite unrelated working changes.
- Do not commit generated artifacts unless required.
- Do not commit secrets or local environment files.
- Review `git diff` before finishing.
- Run `git diff --check`.
- Keep commits focused and meaningful.
- Avoid excessive commits for a single coherent task.
- Do not rewrite shared Git history without explicit authorization.
- Do not commit or push unless requested.

Every commit should represent a coherent change.

---

# 29. Before Creating a New File

Before creating a file, determine:

- Whether an appropriate module already exists.
- Whether existing functionality can be reused.
- Whether the file has a clear responsibility.
- Whether its location follows the architecture.
- Whether it improves maintainability.
- Whether the functionality belongs in an existing module.

Do not create unnecessary files, placeholder folders, or abstractions solely to make the repository appear more modular.

---

# 30. Verification

After implementation:

1. Review all changed files.
2. Review the final Git diff.
3. Check separation of concerns.
4. Check for duplicated logic.
5. Check type safety.
6. Check authorization boundaries.
7. Check transaction and database integrity.
8. Check imports and unused code.
9. Check API contracts.
10. Check error handling.
11. Check loading, empty, and success states where applicable.
12. Check accessibility and responsiveness when UI changes are involved.
13. Run relevant backend tests.
14. Run frontend lint and build.
15. Run Django system checks.
16. Check migration consistency.
17. Run `git diff --check`.
18. Verify unrelated functionality was not changed.

Do not consider an implementation complete merely because it compiles.

For critical business operations, successful tests must verify the actual business invariants, including concurrency behavior where applicable.

---

# 31. AI Coding Agent Instructions

AI coding agents must:

- Read this document before making changes.
- Inspect the existing implementation before proposing replacements.
- Understand the relevant API contracts and business rules.
- Ask for clarification when a requirement is materially ambiguous.
- Avoid inventing endpoints, fields, dependencies, or project conventions.
- Never claim tests passed unless they were actually executed.
- Never claim browser or integration testing unless performed.
- Never silently change unrelated files.
- Never delete working code without justification.
- Report changed files and verification results accurately.
- Identify limitations and unresolved issues.
- Do not commit or push unless explicitly instructed.

When asked to inspect or review code, do not modify files.

When asked to implement a feature, implement only the requested scope.

When asked to refactor, preserve behavior unless a behavior change is explicitly requested.

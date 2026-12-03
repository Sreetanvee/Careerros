import type {RealityScenario} from '../types/careerOS.ts';

export const REALITY_SCENARIOS_PART_1: RealityScenario[] = [
  // =========================================================================
  // 1. SOFTWARE ENGINEER (5 SCENARIOS)
  // =========================================================================
  {
    id: 'swe-production-failure',
    careerId: 'software-engineer',
    careerTitle: 'Software Engineer',
    title: 'Debugging a Production Failure',
    difficulty: 'Intermediate',
    skillArea: 'Incident Response & Debugging',
    brief:
      'Ten minutes after a Friday afternoon release of a campus course-registration platform, error alerts spike across 18% of student submissions.',
    problemStatement:
      'Restore service reliably while isolating the true root cause without losing student enrollment data.',
    source: 'library',
    stages: [
      {
        id: 'swe-pf-1',
        stageTitle: 'Stage 1 · First 5 Minutes of Triage',
        situation:
          'Support messages are flooding in. Logs show intermittent 500 errors on `/api/enroll`, and the release touched both validation logic and a database migration. What do you do first?',
        options: [
          {
            id: 'swe-pf-1a',
            title: 'Roll back the application release immediately, then inspect logs calmly',
            detail: 'Prioritize stopping active student failures before digging into root cause.',
            tradeoff: 'Restores stability quickly, though rolling back while a schema migration is live requires verifying backward compatibility.',
            consequence: 'Errors drop from 18% to 2% within four minutes, buying breathing room—though 2% of requests still fail on the new column constraint.',
          },
          {
            id: 'swe-pf-1b',
            title: 'Keep production live while reproducing the exact stack trace locally',
            detail: 'Preserve live error signals and diagnose the exact line failing before touching production.',
            tradeoff: 'Avoids risky blind rollback, but students keep hitting errors for another 15–20 minutes.',
            consequence: 'You spot a null-pointer bug on transfer-student records in 12 minutes, while support handles 90 frustrated tickets in the meantime.',
          },
          {
            id: 'swe-pf-1c',
            title: 'Enable maintenance mode across the whole site while debugging',
            detail: 'Eliminate partial data corruption risk by pausing all traffic temporarily.',
            tradeoff: 'Prevents bad writes, but blocks the 82% of students whose enrollments were succeeding.',
            consequence: 'Zero corrupted records occur, and registrars appreciate data safety—though students flood social channels over total downtime.',
          },
        ],
      },
      {
        id: 'swe-pf-2',
        stageTitle: 'Stage 2 · Fixing the Root Cause',
        situation:
          'You confirmed the failure happens only when students without a legacy advisor ID submit forms because the new schema expects a non-null field. How do you ship the fix?',
        options: [
          {
            id: 'swe-pf-2a',
            title: 'Make the field safely nullable with a fallback handler and add an integration test',
            detail: 'Ship a minimal, tested patch that handles legacy and new records cleanly.',
            tradeoff: 'Takes 35 minutes longer than a quick hotfix, but prevents repeat regressions.',
            consequence: 'Staging and production pass cleanly; every affected student enrollment succeeds on retry.',
          },
          {
            id: 'swe-pf-2b',
            title: 'Backfill missing advisor IDs directly in the production database with a placeholder',
            detail: 'Fix the data directly so code stays unchanged and strict.',
            tradeoff: 'Fast, but placeholder IDs can silently corrupt downstream advisor reports if not cleaned up.',
            consequence: 'Enrollments resume immediately, though an academic coordinator later flags 300 students assigned to a dummy advisor.',
          },
          {
            id: 'swe-pf-2c',
            title: 'Feature-flag off the new validation path until Monday’s full review',
            detail: 'Defer the new behavior cleanly until the full team can review edge cases together.',
            tradeoff: 'Safest for Friday evening, though the requested advisor check waits three days.',
            consequence: 'Zero further weekend incidents occur; product agrees Monday morning is safer than rushing a Friday patch.',
          },
        ],
      },
      {
        id: 'swe-pf-3',
        stageTitle: 'Stage 3 · Post-Incident Follow-Through',
        situation:
          'Service is healthy again. Monday morning your manager asks how to stop this class of bug from recurring. What do you champion?',
        options: [
          {
            id: 'swe-pf-3a',
            title: 'Write a blameless postmortem and add anonymized edge-case seed data to CI',
            detail: 'Ensure transfer and legacy student profiles are tested automatically on every PR.',
            tradeoff: 'Requires half a day of engineering time up front, paying off across every future release.',
            consequence: 'Within two weeks, CI catches a similar null-field issue before merge—proving the investment worthwhile.',
          },
          {
            id: 'swe-pf-3b',
            title: 'Ban all Friday releases across the engineering team',
            detail: 'Adopt a strict no-Friday-deploy policy immediately.',
            tradeoff: 'Reduces weekend stress, but does not address why the missing test case slipped through.',
            consequence: 'Weekends stay quieter, though a similar schema bug still pops up on a Tuesday afternoon a month later.',
          },
          {
            id: 'swe-pf-3c',
            title: 'Add manual QA sign-off checklists for every database change',
            detail: 'Require a senior engineer to manually inspect every migration before deployment.',
            tradeoff: 'Adds human oversight, but slows release cadence and creates a single-person bottleneck.',
            consequence: 'Migrations become more careful, though PR review wait times double during busy weeks.',
          },
        ],
      },
    ],
  },
  {
    id: 'swe-performance-slowdown',
    careerId: 'software-engineer',
    careerTitle: 'Software Engineer',
    title: 'Handling a Sudden Performance Slowdown',
    difficulty: 'Intermediate',
    skillArea: 'Performance Profiling & Databases',
    brief:
      'Three hours before a live university showcase, search responses on your student marketplace jump from 120ms to 4.2 seconds under moderate traffic.',
    problemStatement:
      'Diagnose and resolve the latency spike quickly without introducing fragile infrastructure right before a live demo.',
    source: 'library',
    stages: [
      {
        id: 'swe-ps-1',
        stageTitle: 'Stage 1 · Locating the Bottleneck',
        situation:
          'Teammates have competing theories—React re-renders, slow database queries, or external image CDN throttling. How do you begin?',
        options: [
          {
            id: 'swe-ps-1a',
            title: 'Inspect server query timings and browser network waterfalls before editing code',
            detail: 'Measure end-to-end latency breakdown with real profiling tools.',
            tradeoff: 'Takes 10 minutes before writing any code, but avoids optimizing the wrong layer.',
            consequence: 'Profiling immediately reveals an N+1 query firing 180 separate SQL calls per search request.',
          },
          {
            id: 'swe-ps-1b',
            title: 'Add debouncing and memoization to the React search page right away',
            detail: 'Reduce client request volume while someone else checks the backend.',
            tradeoff: 'Cuts duplicate keystroke traffic, though each actual search still crawls at 4 seconds.',
            consequence: 'Server load drops 30%, yet the first search still feels painfully sluggish during rehearsal.',
          },
          {
            id: 'swe-ps-1c',
            title: 'Scale up the server CPU and database tier temporarily for the showcase',
            detail: 'Buy headroom with hardware before diagnosing software inefficiencies.',
            tradeoff: 'Fast short-term cushion, but increases bill and rarely fixes algorithmic N+1 scaling.',
            consequence: 'Latency improves modestly to 2.4s—still noticeably slow once 50 attendees search together.',
          },
        ],
      },
      {
        id: 'swe-ps-2',
        stageTitle: 'Stage 2 · Choosing the Fix Under Time Pressure',
        situation:
          'You confirmed the N+1 query on the listings table. Demo starts in 90 minutes. Which change do you ship?',
        options: [
          {
            id: 'swe-ps-2a',
            title: 'Replace the loop with one batched SQL join and add a regression test',
            detail: 'Keep the diff tight, verify identical JSON output, and test before merging.',
            tradeoff: 'Requires careful SQL verification, but eliminates the root cause cleanly.',
            consequence: 'Response time plunges to 95ms and a teammate reviews the clean 25-line diff in five minutes.',
          },
          {
            id: 'swe-ps-2b',
            title: 'Add an in-memory cache layer with a 5-minute TTL on search responses',
            detail: 'Mask database latency by serving repeated queries from RAM.',
            tradeoff: 'Fast to wire up, but newly posted listings vanish for 5 minutes and cache invalidation risks stale demos.',
            consequence: 'Repeat queries drop to 15ms, though a live presenter’s newly created listing fails to appear on stage.',
          },
          {
            id: 'swe-ps-2c',
            title: 'Paginate search results down to 8 items per page instead of 60',
            detail: 'Shrink query fan-out immediately without touching complex SQL.',
            tradeoff: 'Low-risk code change, yet underlying query inefficiency remains as data grows.',
            consequence: 'Latency drops to 480ms—acceptable for demo day, though users have to click through many pages.',
          },
        ],
      },
      {
        id: 'swe-ps-3',
        stageTitle: 'Stage 3 · Preventing Future Slowdowns',
        situation:
          'The showcase succeeded. Next morning you want to make sure slow queries never surprise the team again.',
        options: [
          {
            id: 'swe-ps-3a',
            title: 'Add a dev-mode query-count warning and p95 latency alert in monitoring',
            detail: 'Surface N+1 loops during local development and catch regressions early.',
            tradeoff: 'Requires light instrumentation work, creating automatic guardrails for everyone.',
            consequence: 'Two weeks later, a teammate catches an accidental loop locally before even opening a PR.',
          },
          {
            id: 'swe-ps-3b',
            title: 'Run a monthly manual load test before major campus events',
            detail: 'Simulate peak traffic periodically to spot bottlenecks.',
            tradeoff: 'Tests realistic scale, though issues still hide between monthly test windows.',
            consequence: 'Event readiness improves markedly, though day-to-day PR regressions still require attention.',
          },
          {
            id: 'swe-ps-3c',
            title: 'Document SQL best practices in the team wiki',
            detail: 'Share clear examples of batching and indexing for new contributors.',
            tradeoff: 'Helpful reference for onboarding, though docs alone are easily overlooked under deadlines.',
            consequence: 'New interns appreciate the guide, though occasional slow queries still slip through reviews.',
          },
        ],
      },
    ],
  },
  {
    id: 'swe-checkout-error-launch',
    careerId: 'software-engineer',
    careerTitle: 'Software Engineer',
    title: 'Fixing a Checkout Error Before Launch',
    difficulty: 'Foundation',
    skillArea: 'Edge-Case Testing & Payment Safety',
    brief:
      'QA discovers that applying a 100% student discount coupon on the event-ticketing checkout causes a double-charge retry loop on slow mobile networks.',
    problemStatement:
      'Eliminate duplicate charges and zero-dollar edge crashes cleanly before ticket sales open tomorrow morning.',
    source: 'library',
    stages: [
      {
        id: 'swe-ce-1',
        stageTitle: 'Stage 1 · Isolating Why Double Charges Happen',
        situation:
          'Users tapping "Pay Now" twice on weak Wi-Fi trigger two separate payment requests, and $0 totals crash the payment provider SDK. Where do you focus first?',
        options: [
          {
            id: 'swe-ce-1a',
            title: 'Inspect both client submit state and server idempotency keys',
            detail: 'Treat payment safety as a backend guarantee first, backed by UI button locking.',
            tradeoff: 'Takes slightly more design thought, but protects even if users refresh or retry over flaky mobile networks.',
            consequence: 'You uncover missing server idempotency keys plus an unguarded $0 amount call to the payment gateway.',
          },
          {
            id: 'swe-ce-1b',
            title: 'Disable the submit button on click in React immediately',
            detail: 'Prevent double clicks at the UI layer as fast as possible.',
            tradeoff: 'Quick UX improvement, but does not protect against network timeouts or page refreshes.',
            consequence: 'Accidental double-taps stop, yet QA reproduces a duplicate charge by retrying after a simulated timeout.',
          },
          {
            id: 'swe-ce-1c',
            title: 'Temporarily disable discount coupons for launch day',
            detail: 'Remove the $0 edge case from scope until next sprint.',
            tradeoff: 'Avoids one crash, yet leaves the double-charge bug on paid tickets unresolved.',
            consequence: 'Student organizers push back because scholarship attendees rely on 100% coupon codes.',
          },
        ],
      },
      {
        id: 'swe-ce-2',
        stageTitle: 'Stage 2 · Handling the $0 Free-Ticket Flow',
        situation:
          'Now that server idempotency keys prevent duplicate charges, how should $0 coupon orders be processed?',
        options: [
          {
            id: 'swe-ce-2a',
            title: 'Bypass the external payment gateway on the server when verified total equals $0',
            detail: 'Validate coupon authenticity server-side, confirm $0 total, and issue the ticket directly.',
            tradeoff: 'Requires strict server-side coupon validation so attackers cannot spoof $0 orders.',
            consequence: 'Free scholarship tickets complete in 140ms with zero gateway errors and clean audit logs.',
          },
          {
            id: 'swe-ce-2b',
            title: 'Require a $0.50 minimum card authorization that is automatically refunded',
            detail: 'Keep all orders flowing through one unified payment gateway code path.',
            tradeoff: 'Simpler backend branching, but blocks scholarship students who do not hold credit cards.',
            consequence: 'Code stays unified, yet 15% of scholarship students cannot claim their free tickets.',
          },
          {
            id: 'swe-ce-2c',
            title: 'Route 100% coupon holders to a manual Google Form handled by organizers',
            detail: 'Avoid writing custom $0 checkout logic before tomorrow morning.',
            tradeoff: 'Zero code risk tonight, but creates manual spreadsheet work and inconsistent ticket confirmations.',
            consequence: 'Launch runs cleanly for paid buyers, while organizers spend three hours emailing manual QR codes.',
          },
        ],
      },
      {
        id: 'swe-ce-3',
        stageTitle: 'Stage 3 · Verifying Under Realistic Conditions',
        situation:
          'Your code is written at 8 PM. How do you verify confidence before going to sleep?',
        options: [
          {
            id: 'swe-ce-3a',
            title: 'Run automated tests for $0 coupons, partial discounts, and concurrent duplicate POSTs',
            detail: 'Simulate flaky network retries in tests against sandbox payment endpoints.',
            tradeoff: 'Adds 40 minutes tonight, dramatically lowering morning launch risk.',
            consequence: 'Tests expose one subtle race condition on coupon usage limits—fixed before a single user hits checkout.',
          },
          {
            id: 'swe-ce-3b',
            title: 'Manually test one paid order and one coupon order in Chrome',
            detail: 'Sanity-check the happy paths quickly and ship.',
            tradeoff: 'Fast, though misses concurrent race conditions under real morning rush.',
            consequence: 'Happy paths work, though a burst of simultaneous free claims briefly over-allocates two seats.',
          },
          {
            id: 'swe-ce-3c',
            title: 'Deploy to production silently and monitor live transactions in the morning',
            detail: 'Watch real logs closely when tickets open at 9 AM.',
            tradeoff: 'Saves tonight’s time, but puts live buyers on the front line of testing.',
            consequence: 'Early buyers spot a minor receipt formatting bug that takes 20 tense minutes to hotfix.',
          },
        ],
      },
    ],
  },
  {
    id: 'swe-code-review',
    careerId: 'software-engineer',
    careerTitle: 'Software Engineer',
    title: "Reviewing a Teammate's Code",
    difficulty: 'Foundation',
    skillArea: 'Code Review & Engineering Collaboration',
    brief:
      'A junior teammate opens a 450-line pull request right before sprint freeze. The feature works, but includes an unvalidated SQL filter, duplicated helpers, and minor naming style differences.',
    problemStatement:
      'Give constructive, prioritized code review feedback that protects security and quality while helping your teammate grow.',
    source: 'library',
    stages: [
      {
        id: 'swe-cr-1',
        stageTitle: 'Stage 1 · Prioritizing Your Review Comments',
        situation:
          'You spot three kinds of issues: a real SQL injection risk, duplicated date logic across three files, and 15 minor variable-naming preferences. How do you structure your review?',
        options: [
          {
            id: 'swe-cr-1a',
            title: 'Clearly separate blocking security/correctness fixes from optional polish suggestions',
            detail: 'Flag the parameterized query as a must-fix, explain why clearly, and mark naming tips as non-blocking.',
            tradeoff: 'Takes a few extra minutes to write thoughtful labels, but builds trust and speeds resolution.',
            consequence: 'Your teammate immediately understands what matters most and fixes the security issue without feeling nitpicked.',
          },
          {
            id: 'swe-cr-1b',
            title: 'Leave 28 inline comments covering every single style, naming, and logic flaw equally',
            detail: 'Be exhaustive so the codebase stays spotless.',
            tradeoff: 'Thorough, yet burying a critical security bug inside 25 minor nits overwhelms junior engineers.',
            consequence: 'Your teammate spends two hours renaming variables and feels discouraged before even noticing the security fix.',
          },
          {
            id: 'swe-cr-1c',
            title: 'Approve the PR to hit sprint freeze and open a tech-debt ticket for Monday',
            detail: 'Avoid blocking the release schedule and clean up afterward.',
            tradeoff: 'Hits sprint deadline, but knowingly ships a live security flaw to production.',
            consequence: 'Security scanning flags the unparameterized query after merge, triggering an urgent hotfix.',
          },
        ],
      },
      {
        id: 'swe-cr-2',
        stageTitle: 'Stage 2 · Handling the Teammate’s Pushback',
        situation:
          'Your teammate fixes the SQL query cleanly, but replies that refactoring the duplicated date helpers will take half a day and might miss sprint demo. How do you respond?',
        options: [
          {
            id: 'swe-cr-2a',
            title: 'Offer a 15-minute pairing call to extract one shared helper cleanly together',
            detail: 'Unblock them collaboratively instead of debating back and forth in comments.',
            tradeoff: 'Uses 15 minutes of your focus time, but turns review friction into mentorship.',
            consequence: 'Together you simplify 90 lines in 12 minutes, and the PR merges clean and early.',
          },
          {
            id: 'swe-cr-2b',
            title: 'Accept the duplication for demo and add a clear TODO issue linked to next sprint',
            detail: 'Keep safety non-negotiable while staying pragmatic about non-critical DRY cleanup.',
            tradeoff: 'Leaves minor duplication briefly, yet preserves momentum and mutual respect.',
            consequence: 'Demo succeeds smoothly, and your teammate proactively refactors the helper on Monday.',
          },
          {
            id: 'swe-cr-2c',
            title: 'Hold the PR blocked until every duplicated line is refactored solo',
            detail: 'Enforce strict cleanliness standards consistently.',
            tradeoff: 'Keeps the repo tidy immediately, though misses the demo over non-critical cleanup.',
            consequence: 'The refactor is clean, yet product is frustrated that a working, safe feature missed demo.',
          },
        ],
      },
      {
        id: 'swe-cr-3',
        stageTitle: 'Stage 3 · Improving Team Review Culture',
        situation:
          'During retrospective, the team notes that large end-of-sprint PRs keep causing stressful reviews. What do you suggest?',
        options: [
          {
            id: 'swe-cr-3a',
            title: 'Encourage smaller stacked PRs under 200 lines plus automated linter formatting',
            detail: 'Automate style checks so humans focus purely on architecture, correctness, and clarity.',
            tradeoff: 'Requires small workflow adjustments, cutting review turnaround time dramatically.',
            consequence: 'Style debates disappear and average PR review time drops from 2 days to 3 hours.',
          },
          {
            id: 'swe-cr-3b',
            title: 'Require two senior engineers to sign off on every pull request',
            detail: 'Increase review rigor across all commits.',
            tradeoff: 'Catches more edge cases, but doubles review bottlenecks for small bug fixes.',
            consequence: 'Quality stays high, though sprint velocity dips due to waiting on dual approvals.',
          },
          {
            id: 'swe-cr-3c',
            title: 'Keep reviews informal and optional for minor features',
            detail: 'Trust engineers to ship faster without review friction.',
            tradeoff: 'Faster individual merges, at the cost of missed security bugs and siloed knowledge.',
            consequence: 'Two subtle bugs reach staging the next sprint, leading the team back to structured reviews.',
          },
        ],
      },
    ],
  },
  {
    id: 'swe-technical-approaches',
    careerId: 'software-engineer',
    careerTitle: 'Software Engineer',
    title: 'Choosing Between Two Technical Approaches',
    difficulty: 'Advanced',
    skillArea: 'System Design & Trade-Offs',
    brief:
      'Your 4-person startup team needs real-time collaborative notes for 3,000 active students. One engineer proposes building a custom WebSocket + CRDT engine; another proposes starting with battle-tested periodic sync plus optimistic updates.',
    problemStatement:
      'Select an engineering architecture that balances user experience, team capacity, reliability, and future evolution.',
    source: 'library',
    stages: [
      {
        id: 'swe-ta-1',
        stageTitle: 'Stage 1 · Clarifying Actual Product Requirements',
        situation:
          'Both engineers are passionate about their architectures. Before voting, what question moves the discussion forward most?',
        options: [
          {
            id: 'swe-ta-1a',
            title: 'Check how often multiple students truly edit the exact same paragraph simultaneously',
            detail: 'Ground architecture complexity in real concurrency needs and user workflows.',
            tradeoff: 'Pauses the technical debate briefly, ensuring you do not over-engineer for imaginary scale.',
            consequence: 'Usage logs show 92% of notes have one author at a time, and 8% have 2–3 study partners editing together.',
          },
          {
            id: 'swe-ta-1b',
            title: 'Benchmark raw WebSocket throughput vs. REST latency right away',
            detail: 'Compare low-level transport performance numbers first.',
            tradeoff: 'Produces clean benchmarks, though transport speed is rarely the hardest part of collaborative editing.',
            consequence: 'Both transports easily handle 3,000 users; conflict resolution turns out to be the true complexity.',
          },
          {
            id: 'swe-ta-1c',
            title: 'Let the senior engineer pick whichever stack they know fastest',
            detail: 'Optimize for immediate familiarity and avoid prolonged debate.',
            tradeoff: 'Quick decision, but risks team misalignment or unexamined long-term maintenance costs.',
            consequence: 'The junior engineers feel excluded from design ownership and struggle to debug the chosen stack later.',
          },
        ],
      },
      {
        id: 'swe-ta-2',
        stageTitle: 'Stage 2 · Picking the Architecture',
        situation:
          'You have 4 weeks to launch a reliable v1 with a 4-person team. Which architecture do you recommend?',
        options: [
          {
            id: 'swe-ta-2a',
            title: 'Adopt an established open-source CRDT library (e.g., Yjs) over WebSockets',
            detail: 'Deliver genuine real-time co-editing without hand-rolling notoriously tricky conflict math.',
            tradeoff: 'Introduces a third-party dependency to learn, yet saves months of custom distributed-systems bugs.',
            consequence: 'Team prototypes live co-editing in 4 days and spends the remaining weeks polishing persistence and offline recovery.',
          },
          {
            id: 'swe-ta-2b',
            title: 'Build a custom in-house CRDT engine from scratch for total control',
            detail: 'Avoid external dependencies and tailor every detail to your app.',
            tradeoff: 'Maximum control and deep learning, but high risk of subtle data-loss bugs and missed launch dates.',
            consequence: 'Edge cases with offline merges consume 5 weeks, pushing launch back and exhausting the small team.',
          },
          {
            id: 'swe-ta-2c',
            title: 'Ship section-level locking with fast auto-save for v1, revisiting live co-editing later',
            detail: 'Keep backend architecture dead simple and ship reliably in 2 weeks.',
            tradeoff: 'Zero merge conflicts and rock-solid reliability, though slightly less magical when two peers edit the same line.',
            consequence: 'v1 launches a week early with zero lost notes; students ask for live cursors later once adoption grows.',
          },
        ],
      },
      {
        id: 'swe-ta-3',
        stageTitle: 'Stage 3 · Documenting the Decision',
        situation:
          'Six months from now, new engineers will wonder why you chose this design. How do you close out the architecture phase?',
        options: [
          {
            id: 'swe-ta-3a',
            title: 'Write a 1-page Architecture Decision Record (ADR) listing options, trade-offs, and triggers to revisit',
            detail: 'Capture context concisely in the repository alongside code.',
            tradeoff: 'Takes 25 minutes today, preventing hours of repeated debates later.',
            consequence: 'Future hires immediately understand the constraints and know exactly when scaling warrants a migration.',
          },
          {
            id: 'swe-ta-3b',
            title: 'Summarize the winner briefly in team chat and jump into tickets',
            detail: 'Keep documentation lightweight and stay focused on coding.',
            tradeoff: 'Saves time today, though reasoning vanishes in chat history within weeks.',
            consequence: 'Three months later a new engineer spends two days trying to rewrite a choice that had clear reasons.',
          },
          {
            id: 'swe-ta-3c',
            title: 'Create a 25-page exhaustive architecture manual before writing code',
            detail: 'Specify every possible future scenario in detail.',
            tradeoff: 'Comprehensive, but rapidly becomes outdated as real user feedback shifts v1 details.',
            consequence: 'Half the manual diverges from reality within a month and nobody maintains it.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. PRODUCT MANAGER (5 SCENARIOS)
  // =========================================================================
  {
    id: 'pm-prioritizing-features',
    careerId: 'product-manager',
    careerTitle: 'Product Manager',
    title: 'Prioritizing Features Before Launch',
    difficulty: 'Foundation',
    skillArea: 'Prioritization & Scope Trade-Offs',
    brief:
      'Your student study-planner app launches in three weeks. Engineering has capacity for only TWO of four requested features: dark mode, smart exam reminders, PDF syllabus import, and social study streaks.',
    problemStatement:
      'Build a defensible launch scope grounded in user activation and retention rather than whoever spoke loudest.',
    source: 'library',
    stages: [
      {
        id: 'pm-pf-1',
        stageTitle: 'Stage 1 · Gathering Evidence Before Cutting',
        situation:
          'Marketing is pushing hard for social study streaks, while beta testers keep mentioning syllabus setup takes too long. How do you evaluate the four candidates?',
        options: [
          {
            id: 'pm-pf-1a',
            title: 'Compare beta drop-off funnels with user interviews to find the biggest activation blocker',
            detail: 'Check where students actually abandon setup before ranking nice-to-haves.',
            tradeoff: 'Takes a day of synthesis, delaying a quick answer, but anchors scope in real behavior.',
            consequence: 'Data shows 61% of beta users quit while manually typing assignment dates—making PDF syllabus import a massive unlock.',
          },
          {
            id: 'pm-pf-1b',
            title: 'Run an internal team vote so engineering, design, and marketing feel equally heard',
            detail: 'Choose the top two features by democratic team vote.',
            tradeoff: 'Creates fast internal consensus, though team tastes often differ from first-time users.',
            consequence: 'The team votes for dark mode and streaks—popular in-house, but setup friction stays unresolved.',
          },
          {
            id: 'pm-pf-1c',
            title: 'Ask engineering to squeeze all four features in by cutting polish and QA time',
            detail: 'Avoid saying no to any stakeholder before launch.',
            tradeoff: 'Keeps everyone happy today, while raising launch bug risk across every feature.',
            consequence: 'Half-baked versions of all four ship with confusing errors, hurting day-one ratings.',
          },
        ],
      },
      {
        id: 'pm-pf-2',
        stageTitle: 'Stage 2 · Making the Hard Cut',
        situation:
          'You confirmed syllabus setup and forgetting deadlines are the top two pain points. Marketing still insists streaks drive viral signups. Which two do you prioritize for v1?',
        options: [
          {
            id: 'pm-pf-2a',
            title: 'Ship PDF syllabus import + smart exam reminders; schedule streaks for v1.1',
            detail: 'Nail core retention first so viral users actually stick when streaks arrive next month.',
            tradeoff: 'Slower initial social buzz, but far stronger week-2 retention and word-of-mouth.',
            consequence: 'Marketing initially pushes back, then agrees once you share the 61% onboarding drop-off data.',
          },
          {
            id: 'pm-pf-2b',
            title: 'Ship PDF syllabus import + social streaks; defer smart reminders',
            detail: 'Pair one core utility unlock with one growth loop.',
            tradeoff: 'Balances acquisition and setup, though students without reminders still miss study deadlines.',
            consequence: 'Signups grow briskly in week one, though week-three active usage dips because reminders are missing.',
          },
          {
            id: 'pm-pf-2c',
            title: 'Ship dark mode + smart reminders because engineering says they are lowest risk',
            detail: 'Guarantee an ultra-clean, zero-stress launch date.',
            tradeoff: 'Very smooth engineering sprint, yet leaves the #1 onboarding drop-off untouched.',
            consequence: 'The app looks crisp and ships early, though manual date entry still deters half of new signups.',
          },
        ],
      },
      {
        id: 'pm-pf-3',
        stageTitle: 'Stage 3 · Communicating "Not Now" Clearly',
        situation:
          'How do you share the final scope with disappointed stakeholders so trust stays strong?',
        options: [
          {
            id: 'pm-pf-3a',
            title: 'Share a concise 1-page decision memo showing evidence, cut rationale, and exact v1.1 revisit criteria',
            detail: 'Make clear what metric unlocks streaks and dark mode next.',
            tradeoff: 'Requires thoughtful writing, turning potential resentment into shared clarity.',
            consequence: 'Marketing helps design the v1.1 streak launch around the newly retained user base.',
          },
          {
            id: 'pm-pf-3b',
            title: 'Promise every deferred feature will definitely ship the week after launch',
            detail: 'Soften the blow with an optimistic quick timeline.',
            tradeoff: 'Calms the room today, but damages credibility when post-launch bug fixes take priority.',
            consequence: 'Two weeks later stakeholders lose trust when v1.1 slips.',
          },
          {
            id: 'pm-pf-3c',
            title: 'Simply update the Jira board without a written explanation',
            detail: 'Let ticket priorities speak for themselves.',
            tradeoff: 'Fastest for you, but leaves teammates confused about why their ideas disappeared.',
            consequence: 'Side conversations pop up questioning product direction during sprint stand-ups.',
          },
        ],
      },
    ],
  },
  {
    id: 'pm-500-complaints',
    careerId: 'product-manager',
    careerTitle: 'Product Manager',
    title: 'Handling 500 Customer Complaints',
    difficulty: 'Intermediate',
    skillArea: 'Customer Crisis & Root-Cause Synthesis',
    brief:
      'Overnight after a redesigned dashboard rollout, your support inbox receives 500 complaints—ranging from "where did my saved notes go?" to angry 1-star app store reviews.',
    problemStatement:
      'Triage a sudden wave of angry feedback systematically, protect user trust, and guide engineering toward the highest-impact recovery.',
    source: 'library',
    stages: [
      {
        id: 'pm-500-1',
        stageTitle: 'Stage 1 · Turning Noise Into Signal',
        situation:
          'Everyone is panicked reading random angry tickets. What is your first move in the opening 30 minutes?',
        options: [
          {
            id: 'pm-500-1a',
            title: 'Sample and tag 50 complaints into distinct clusters while verifying whether any user data was actually lost',
            detail: 'Separate terrifying data-loss rumors from navigation confusion immediately.',
            tradeoff: 'Delays an instant public reply by 25 minutes, but prevents issuing an inaccurate statement.',
            consequence: 'You discover zero notes were deleted—they moved behind an unlabeled sidebar icon, accounting for 78% of all 500 tickets!',
          },
          {
            id: 'pm-500-1b',
            title: 'Roll back the entire redesign immediately before reading ticket details',
            detail: 'Stop the bleeding as fast as possible.',
            tradeoff: 'Calms existing power users quickly, but also breaks new onboarding links sent in today’s press email.',
            consequence: 'Complaints drop fast, though leadership asks why a simple label fix wasn’t checked first.',
          },
          {
            id: 'pm-500-1c',
            title: 'Send an automated email telling users to read the new help guide',
            detail: 'Deflect ticket volume immediately.',
            tradeoff: 'Saves engineering time, yet feels dismissive to students scared their exam notes vanished.',
            consequence: 'Frustration intensifies on social media as users feel blamed for a confusing redesign.',
          },
        ],
      },
      {
        id: 'pm-500-2',
        stageTitle: 'Stage 2 · Coordinating Recovery',
        situation:
          'You know 78% of complaints are about hidden saved notes, 15% are a real mobile layout bug, and 7% are general dislike of the new colors. What plan do you execute?',
        options: [
          {
            id: 'pm-500-2a',
            title: 'Ship an immediate top-nav "Saved Notes" button + mobile fix today, and publish an honest in-app banner',
            detail: 'Fix the two real usability failures fast while reassuring users their notes are 100% safe.',
            tradeoff: 'Requires pulling design and engineering onto a same-day patch, deferring sprint work by one day.',
            consequence: 'Support volume drops 85% by evening, and several users update their reviews thanking the team for listening.',
          },
          {
            id: 'pm-500-2b',
            title: 'Keep the new minimalist icon and add a 5-step onboarding tooltip tour',
            detail: 'Preserve the visual design while teaching users where notes moved.',
            tradeoff: 'Protects aesthetic vision, though most stressed students dismiss tooltip popups immediately.',
            consequence: 'Ticket volume drops only 30%; support remains overloaded all week.',
          },
          {
            id: 'pm-500-2c',
            title: 'Offer a "Switch back to Classic View" toggle indefinitely',
            detail: 'Let every user choose their preferred layout.',
            tradeoff: 'Pleases unhappy users immediately, but doubles long-term UI maintenance burden for engineering.',
            consequence: 'Complaints vanish, yet every future feature now takes twice as long to build across two UIs.',
          },
        ],
      },
      {
        id: 'pm-500-3',
        stageTitle: 'Stage 3 · Preventing the Next Backlash',
        situation:
          'Calm has returned. How do you change your rollout process for major redesigns?',
        options: [
          {
            id: 'pm-500-3a',
            title: 'Require staged percentage rollouts (5% → 25% → 100%) plus task-completion usability tests with existing users',
            detail: 'Catch habit-breaking changes on a small cohort before 100% exposure.',
            tradeoff: 'Adds 3–4 days to big launches, saving huge reputation and support costs.',
            consequence: 'Your next redesign spots a confusing filter at 5% rollout and launches cleanly to 100%.',
          },
          {
            id: 'pm-500-3b',
            title: 'Avoid visual redesigns altogether and only ship incremental backend updates',
            detail: 'Eliminate change backlash completely.',
            tradeoff: 'Zero user shock, though product usability slowly stagnates over time.',
            consequence: 'Complaints stay low, while newer competitors overtake your aging interface.',
          },
          {
            id: 'pm-500-3c',
            title: 'Hire extra temporary support agents before every release',
            detail: 'Absorb complaint spikes smoothly with more support capacity.',
            tradeoff: 'Improves response speed, yet treats symptoms rather than preventing user confusion.',
            consequence: 'Tickets get faster replies, though recurring usability friction still hurts retention.',
          },
        ],
      },
    ],
  },
  {
    id: 'pm-design-eng-disagreement',
    careerId: 'product-manager',
    careerTitle: 'Product Manager',
    title: 'Resolving Disagreement Between Design and Engineering',
    difficulty: 'Intermediate',
    skillArea: 'Cross-Functional Alignment',
    brief:
      'Your lead designer crafted a fluid drag-and-drop course scheduler; your lead engineer insists building it accessibly and reliably takes 3 weeks we do not have and wants plain dropdowns instead.',
    problemStatement:
      'De-escalate tension and guide both disciplines toward a user-centered compromise that respects both craft and engineering reality.',
    source: 'library',
    stages: [
      {
        id: 'pm-de-1',
        stageTitle: 'Stage 1 · Reframing the Conflict',
        situation:
          'The Slack thread is getting terse. Design feels engineering does not care about user experience; engineering feels design ignores technical constraints. How do you intervene?',
        options: [
          {
            id: 'pm-de-1a',
            title: 'Move to a 20-minute whiteboard call focused on the shared user goal, not defending either mockup',
            detail: 'Ask both sides: what exact user frustration are we solving in 10 days?',
            tradeoff: 'Requires active facilitation skill, transforming an adversarial debate into joint problem-solving.',
            consequence: 'Both sides drop defensiveness once they agree students simply hate guessing whether two classes overlap.',
          },
          {
            id: 'pm-de-1b',
            title: 'Side decisively with engineering to protect the launch timeline',
            detail: 'Make a fast executive call for plain dropdowns.',
            tradeoff: 'Ends debate in 2 minutes, but alienates design and ships a clunky scheduling experience.',
            consequence: 'Schedule ships on time, though design feels unheard and students still complain overlap checking is hard.',
          },
          {
            id: 'pm-de-1c',
            title: 'Side decisively with design and tell engineering to find a way to build drag-and-drop',
            detail: 'Protect user delight as top priority.',
            tradeoff: 'Keeps visual ambition high, while risking burnout and fragile keyboard accessibility.',
            consequence: 'Engineering works late nights; keyboard users cannot use the drag controls cleanly.',
          },
        ],
      },
      {
        id: 'pm-de-2',
        stageTitle: 'Stage 2 · Co-Creating the Solution',
        situation:
          'Now that both agree the real goal is effortless conflict-free scheduling, three hybrid ideas emerge. Which do you align around?',
        options: [
          {
            id: 'pm-de-2a',
            title: 'Click-to-place visual weekly grid with instant overlap highlights (4 days to build, fully keyboard accessible)',
            detail: 'Delivers visual clarity without fragile drag-physics complexity.',
            tradeoff: 'Gives up mouse-dragging flourish, while keeping 90% of visual delight and 100% accessibility.',
            consequence: 'Both designer and engineer light up—design refines the visual states and engineering finishes in 3.5 days.',
          },
          {
            id: 'pm-de-2b',
            title: 'Drop in an unvetted third-party drag-and-drop library to get drag behavior fast',
            detail: 'Attempt to satisfy both sides via external code.',
            tradeoff: 'Fast initial demo, though unfamiliar libraries often bring mobile touch bugs and accessibility gaps.',
            consequence: 'Desktop looks neat, yet mobile Safari scrolling breaks two days before release.',
          },
          {
            id: 'pm-de-2c',
            title: 'Build plain dropdowns for v1 and promise drag-and-drop for next quarter',
            detail: 'Minimum build cost right now.',
            tradeoff: 'Zero technical risk, though misses the chance for an immediately intuitive visual calendar.',
            consequence: 'Safe delivery, though early student reviews describe scheduling as tedious.',
          },
        ],
      },
      {
        id: 'pm-de-3',
        stageTitle: 'Stage 3 · Strengthening Future Collaboration',
        situation:
          'The visual click-to-place grid tests wonderfully. How do you prevent late-stage design/engineering clashes next sprint?',
        options: [
          {
            id: 'pm-de-3a',
            title: 'Invite an engineer into early wireframe sketches before high-fidelity polish begins',
            detail: 'Surface technical constraints while ideas are still cheap to reshape.',
            tradeoff: 'Adds one 30-minute early review per feature, saving days of rework.',
            consequence: 'Design and engineering start co-sketching early, and friction drops sharply.',
          },
          {
            id: 'pm-de-3b',
            title: 'Act as the sole go-between so design and engineering never debate directly',
            detail: 'Absorb all communication friction yourself.',
            tradeoff: 'Prevents heated chats, yet creates a slow telephone-game bottleneck.',
            consequence: 'Misunderstandings multiply because nuances get lost in translation.',
          },
          {
            id: 'pm-de-3c',
            title: 'Require engineering cost estimates only after final Figma screens are signed off',
            detail: 'Keep creative exploration unrestricted until handoff.',
            tradeoff: 'Maximizes creative freedom, while repeating the exact late-stage surprise pattern.',
            consequence: 'The next sprint hits another painful scope clash at handoff.',
          },
        ],
      },
    ],
  },
  {
    id: 'pm-delay-launch',
    careerId: 'product-manager',
    careerTitle: 'Product Manager',
    title: 'Deciding Whether to Delay a Product Launch',
    difficulty: 'Advanced',
    skillArea: 'Launch Readiness & Risk Judgment',
    brief:
      'Two days before releasing a student study-planner to 2,000 beta users, engineering discovers an edge-case sync bug affecting offline mobile edits, while marketing’s campus newsletter is already scheduled.',
    problemStatement:
      'Weigh user trust, data integrity, team morale, and launch visibility to make a clear ship-or-delay recommendation.',
    source: 'library',
    stages: [
      {
        id: 'pm-dl-1',
        stageTitle: 'Stage 1 · Sizing the Real Risk',
        situation:
          'Engineering estimates a clean offline sync fix takes 4 days. Leadership asks why we cannot still launch Friday morning. What is your first step?',
        options: [
          {
            id: 'pm-dl-1a',
            title: 'Check beta telemetry with engineering to measure how often offline edits happen and whether data loss occurs',
            detail: 'Anchor the launch call in concrete impact rather than instinct.',
            tradeoff: 'Takes 30 minutes of focused digging before answering leadership.',
            consequence: 'Logs reveal 9% of sessions lose Wi-Fi briefly—and without a guard, edits silently overwrite each other.',
          },
          {
            id: 'pm-dl-1b',
            title: 'Push engineering to work overnight to patch offline sync by Friday',
            detail: 'Protect the announced marketing schedule at all costs.',
            tradeoff: 'Might hit Friday, yet rushed sync code often introduces worse online data bugs.',
            consequence: 'Engineering warns an overnight patch is high-risk, and morale drops visibly.',
          },
          {
            id: 'pm-dl-1c',
            title: 'Email leadership immediately announcing a two-week delay',
            detail: 'Default to maximum caution before checking scoped workarounds.',
            tradeoff: 'Eliminates launch risk, though leadership questions whether a narrower option was explored.',
            consequence: 'Leadership asks why offline mode couldn’t simply be read-only for v1.',
          },
        ],
      },
      {
        id: 'pm-dl-2',
        stageTitle: 'Stage 2 · Making the Launch Decision',
        situation:
          'With 9% offline risk confirmed, three concrete paths are on the table. Which decision do you champion?',
        options: [
          {
            id: 'pm-dl-2a',
            title: 'Ship Friday with an explicit read-only banner whenever offline; deliver full offline sync in week 2',
            detail: 'Eliminate silent data loss in 3 hours of engineering work while delivering 91% of value on time.',
            tradeoff: 'Students offline cannot edit until week 2, yet zero notes are ever lost and launch momentum holds.',
            consequence: 'Engineering builds the safe guardrail cleanly, zero data loss occurs, and Friday’s launch lands smoothly.',
          },
          {
            id: 'pm-dl-2b',
            title: 'Delay launch by 4 business days so full offline sync ships rock-solid from day one',
            detail: 'Negotiate a Tuesday newsletter slot with marketing and protect quality completely.',
            tradeoff: 'Slight schedule slip, yet first impressions include flawless offline reliability.',
            consequence: 'Marketing shifts the send cleanly; engineering appreciates the protection of quality and ships a spotless v1.',
          },
          {
            id: 'pm-dl-2c',
            title: 'Ship full offline editing Friday and add a small caveat in the release notes',
            detail: 'Avoid both delay and feature cuts.',
            tradeoff: 'Hits every advertised bullet, while exposing ~180 users to silent note loss.',
            consequence: 'On day one, 18 students lose lecture notes during campus Wi-Fi drops, damaging early trust.',
          },
        ],
      },
      {
        id: 'pm-dl-3',
        stageTitle: 'Stage 3 · Post-Launch Follow-Through',
        situation:
          'One week after launch, activation is strong, though some students say onboarding feels slightly dense. What do you do next?',
        options: [
          {
            id: 'pm-dl-3a',
            title: 'Run five 15-minute user calls and publish a crisp 1-page post-launch review',
            detail: 'Combine usage metrics with live student voices before planning v1.1.',
            tradeoff: 'Takes half a day of discovery, leading to surgical high-impact fixes.',
            consequence: 'You find one confusing label causing half the drop-off—an easy v1.1 win.',
          },
          {
            id: 'pm-dl-3b',
            title: 'Move immediately to the next big roadmap feature (calendar export)',
            detail: 'Keep shipping velocity high.',
            tradeoff: 'Adds features quickly, while onboarding friction keeps leaking new signups.',
            consequence: 'Fewer students even reach the new calendar export because onboarding still trips them up.',
          },
          {
            id: 'pm-dl-3c',
            title: 'Send a 25-question survey to all 2,000 beta users',
            detail: 'Collect broad quantitative feedback.',
            tradeoff: 'Wide reach, though long surveys get low response rates and lack nuanced "why" context.',
            consequence: 'Only 3% complete the survey, leaving you guessing which exact screen confused them.',
          },
        ],
      },
    ],
  },
  {
    id: 'pm-quality-vs-deadlines',
    careerId: 'product-manager',
    careerTitle: 'Product Manager',
    title: 'Balancing Product Quality Against Delivery Deadlines',
    difficulty: 'Intermediate',
    skillArea: 'Quality Bars & Delivery Strategy',
    brief:
      'A university partner signed an agreement expecting your career-portal pilot before Fall Orientation in 10 days. Core flows work, yet mobile tablet layouts, CSV export edge cases, and empty states remain rough.',
    problemStatement:
      'Define a clear "minimum lovable quality bar" that meets the real orientation deadline without shipping a broken partner experience.',
    source: 'library',
    stages: [
      {
        id: 'pm-qd-1',
        stageTitle: 'Stage 1 · Defining Must-Have Quality vs. Polish',
        situation:
          'You have 10 days and 18 open polish bugs. Not all 18 can be fixed in time. How do you triage?',
        options: [
          {
            id: 'pm-qd-1a',
            title: 'Rank bugs by orientation-day user path: fix every blocker in student signup and advisor login first',
            detail: 'Ensure the exact workflows used during Orientation Week are bulletproof.',
            tradeoff: 'Leaves secondary admin CSV polish for week 2, while guaranteeing a calm student first impression.',
            consequence: 'You narrow the true critical list to 6 issues—all comfortably solvable in 6 days.',
          },
          {
            id: 'pm-qd-1b',
            title: 'Work top-to-bottom through the bug list by ticket creation date',
            detail: 'Clear bugs fairly in the order they were filed.',
            tradeoff: 'Simple process, yet risks spending days on a rare admin export while mobile signup stays rough.',
            consequence: 'Day 8 arrives with spotless CSV exports and a broken mobile registration form.',
          },
          {
            id: 'pm-qd-1c',
            title: 'Ask the university partner to postpone the pilot until Spring semester',
            detail: 'Refuse to ship until all 18 items reach perfection.',
            tradeoff: 'Guarantees complete polish, yet misses the biggest campus onboarding moment of the year.',
            consequence: 'The partner looks at alternative vendors because Fall Orientation cannot move.',
          },
        ],
      },
      {
        id: 'pm-qd-2',
        stageTitle: 'Stage 2 · Setting Honest Expectations With the Partner',
        situation:
          'Six critical student flows will be rock-solid; advanced CSV export formatting will arrive 10 days after orientation. How do you communicate with the university director?',
        options: [
          {
            id: 'pm-qd-2a',
            title: 'Walk the director through a live demo today and confirm whether CSV exports are needed before week 3',
            detail: 'Be transparent early and align on real partner timelines.',
            tradeoff: 'Feels vulnerable admitting one piece is deferred, yet builds deep institutional trust.',
            consequence: 'The director laughs with relief—they do not run CSV reports until midterms anyway!',
          },
          {
            id: 'pm-qd-2b',
            title: 'Stay quiet about the rough CSV export hoping they will not notice before week 2',
            detail: 'Avoid worrying the partner unnecessarily.',
            tradeoff: 'Avoids an awkward call today, at high risk of losing trust if an advisor clicks Export on day 1.',
            consequence: 'An advisor tries exporting on day 2, hits garbled columns, and escalates to leadership.',
          },
          {
            id: 'pm-qd-2c',
            title: 'Hide the CSV Export button completely without telling anyone',
            detail: 'Remove broken surface area quietly.',
            tradeoff: 'Prevents crashes, though surprises admins who expected the feature from sales slides.',
            consequence: 'Admins file urgent "missing feature" tickets thinking permissions broke.',
          },
        ],
      },
      {
        id: 'pm-qd-3',
        stageTitle: 'Stage 3 · Protecting Quality Debt After Launch',
        situation:
          'Orientation pilot succeeds with 850 students onboarded smoothly. Next sprint, sales asks for three brand-new features immediately. What do you protect?',
        options: [
          {
            id: 'pm-qd-3a',
            title: 'Reserve 30% of next sprint to finish the promised CSV polish and empty states before adding new scope',
            detail: 'Honor commitments and pay down intentional launch shortcuts promptly.',
            tradeoff: 'Slightly slows new sales features for one week while preventing chronic quality decay.',
            consequence: 'Partner renews enthusiastically and engineering respects that "we’ll fix it after launch" actually happens.',
          },
          {
            id: 'pm-qd-3b',
            title: 'Pivot 100% of engineering onto the new sales requests while momentum is hot',
            detail: 'Maximize short-term commercial pipeline.',
            tradeoff: 'Wins fast demos, yet deferred rough edges accumulate into permanent product fragility.',
            consequence: 'By midterms, CSV bugs and broken empty states trigger partner renewal concerns.',
          },
          {
            id: 'pm-qd-3c',
            title: 'Freeze all new features for an entire month for total refactoring',
            detail: 'Achieve perfection across every screen.',
            tradeoff: 'Very clean codebase, though risks losing momentum with prospective partner schools.',
            consequence: 'Quality shines, yet sales misses two fall evaluation cycles.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. UI/UX DESIGNER (5 SCENARIOS)
  // =========================================================================
  {
    id: 'ux-confusing-checkout',
    careerId: 'ui-ux-designer',
    careerTitle: 'UI/UX Designer',
    title: 'Redesigning a Confusing Checkout Process',
    difficulty: 'Foundation',
    skillArea: 'Information Architecture & Conversion UX',
    brief:
      'Analytics show 52% of students abandon your online bookstore checkout on the shipping-and-payment step, and support receives daily questions about unexpected fees.',
    problemStatement:
      'Diagnose why users drop off and simplify the checkout flow so pricing, steps, and errors feel calm and predictable.',
    source: 'library',
    stages: [
      {
        id: 'ux-cc-1',
        stageTitle: 'Stage 1 · Uncovering the True Friction',
        situation:
          'The founder thinks the checkout button needs to be brighter orange. Before changing colors, what research step gives you real clarity?',
        options: [
          {
            id: 'ux-cc-1a',
            title: 'Watch 5 students complete a test purchase aloud while checking step-by-step funnel drop-off',
            detail: 'Pair behavioral numbers with live observation of hesitation and confusion.',
            tradeoff: 'Takes one afternoon before opening Figma, preventing cosmetic guesswork.',
            consequence: '4 of 5 students freeze when mandatory account creation and surprise shipping fees appear only on the final screen.',
          },
          {
            id: 'ux-cc-1b',
            title: 'Audit competitor bookstore checkouts and copy the sleekest layout',
            detail: 'Adopt established e-commerce patterns quickly.',
            tradeoff: 'Fast inspiration, though misses your store’s specific student-ID pickup and textbook-rental quirks.',
            consequence: 'The new layout looks cleaner, yet textbook-rental return terms still confuse buyers.',
          },
          {
            id: 'ux-cc-1c',
            title: 'A/B test three button colors immediately',
            detail: 'Validate the founder’s hypothesis with live traffic.',
            tradeoff: 'Quick quantitative test, yet color tweaks cannot fix hidden fees or forced account walls.',
            consequence: 'Conversion shifts less than 0.4%, confirming the problem is structural rather than cosmetic.',
          },
        ],
      },
      {
        id: 'ux-cc-2',
        stageTitle: 'Stage 2 · Restructuring the Flow',
        situation:
          'You now know forced sign-up, hidden shipping costs, and vague form error messages drive abandonment. Which redesign direction do you prototype?',
        options: [
          {
            id: 'ux-cc-2a',
            title: 'Allow guest checkout, show full itemized total early, and group fields into 2 calm steps with inline validation',
            detail: 'Eliminate surprises and make errors fixable on the spot.',
            tradeoff: 'Marketing gets fewer forced accounts up front, though you can invite account creation gently on the confirmation screen.',
            consequence: 'Prototype tests show 5 of 5 students complete checkout smoothly in under 55 seconds.',
          },
          {
            id: 'ux-cc-2b',
            title: 'Put every single shipping, billing, coupon, and rental field onto one ultra-compact screen',
            detail: 'Minimize page clicks to zero.',
            tradeoff: 'Fewer transitions, yet dense walls of inputs feel overwhelming on mobile phones.',
            consequence: 'Desktop users move quickly, while mobile testers struggle scrolling back up to find validation errors.',
          },
          {
            id: 'ux-cc-2c',
            title: 'Break checkout into 6 micro-steps with one field per screen',
            detail: 'Keep every screen ultra-minimal.',
            tradeoff: 'Looks airy, yet hiding the final price until screen 6 still triggers distrust.',
            consequence: 'Testers express annoyance tapping Next six times before seeing total shipping cost.',
          },
        ],
      },
      {
        id: 'ux-cc-3',
        stageTitle: 'Stage 3 · Partnering on Edge States',
        situation:
          'Engineering is ready to build your prototype. Which detail makes the biggest real-world quality difference at handoff?',
        options: [
          {
            id: 'ux-cc-3a',
            title: 'Specify declined-card, slow-network loading, expired-coupon, and mobile keyboard states explicitly',
            detail: 'Design for messy real-world moments, not just happy paths.',
            tradeoff: 'Adds two extra Figma frames today, eliminating ambiguous developer guesses.',
            consequence: 'Engineers praise the crystal-clear specs; checkout abandonment drops by 29% after launch.',
          },
          {
            id: 'ux-cc-3b',
            title: 'Hand over polished desktop happy-path screens and let engineering infer error states',
            detail: 'Save design hours and move to the next sprint.',
            tradeoff: 'Faster handoff, yet inconsistent generic browser alerts appear when cards fail.',
            consequence: 'Users hitting card errors see raw error codes and abandon carts anyway.',
          },
          {
            id: 'ux-cc-3c',
            title: 'Focus handoff time purely on micro-animations for the success confetti',
            detail: 'Deliver memorable brand delight at the finish line.',
            tradeoff: 'Fun ending, yet does not help users who stumble during payment entry.',
            consequence: 'Success screen looks delightful, while expired-coupon error states remain confusing.',
          },
        ],
      },
    ],
  },
  {
    id: 'ux-improving-accessibility',
    careerId: 'ui-ux-designer',
    careerTitle: 'UI/UX Designer',
    title: 'Improving Accessibility Across a Live App',
    difficulty: 'Intermediate',
    skillArea: 'Accessibility & Inclusive Design',
    brief:
      'A university accessibility review flags your student exam portal for low-contrast pastel text, missing keyboard focus rings, and color-only pass/fail indicators.',
    problemStatement:
      'Bring the interface to WCAG AA standards while keeping its refined visual warmth and securing engineering buy-in.',
    source: 'library',
    stages: [
      {
        id: 'ux-ia-1',
        stageTitle: 'Stage 1 · Auditing Beyond Automated Checkers',
        situation:
          'An automated scanner listed 40 contrast warnings. How do you ensure you catch real barriers affecting screen-reader and keyboard users?',
        options: [
          {
            id: 'ux-ia-1a',
            title: 'Navigate the entire exam flow using only Tab/Enter and a screen reader alongside contrast audits',
            detail: 'Experience real focus traps, unlabeled icon buttons, and heading order firsthand.',
            tradeoff: 'Takes 90 minutes, catching critical navigation blockers automated contrast tools miss.',
            consequence: 'You discover a modal dialog traps keyboard focus and three icon-only buttons announce simply "button."',
          },
          {
            id: 'ux-ia-1b',
            title: 'Darken the 40 flagged pastel text shades and close the audit ticket',
            detail: 'Resolve every automated scanner warning cleanly.',
            tradeoff: 'Passes automated checks quickly, yet leaves keyboard-only students unable to submit exams.',
            consequence: 'Contrast improves, though a blind student still cannot reach the Submit Exam button.',
          },
          {
            id: 'ux-ia-1c',
            title: 'Propose building a separate "Accessible Text-Only Mode" toggle',
            detail: 'Leave the primary visual design untouched while offering an alternate view.',
            tradeoff: 'Appeals to stakeholders attached to faint pastels, yet separate modes almost always drift out of date and segregate users.',
            consequence: 'Accessibility reviewers reject the separate-mode approach in favor of inclusive core design.',
          },
        ],
      },
      {
        id: 'ux-ia-2',
        stageTitle: 'Stage 2 · Fixing Color-Only Status & Contrast',
        situation:
          'Brand marketing worries darkening muted terracotta and sage text will make the app feel harsh. How do you resolve both contrast and brand harmony?',
        options: [
          {
            id: 'ux-ia-2a',
            title: 'Create dedicated darker text-grade tokens (4.5:1+) while keeping soft brand tints for surfaces, and pair status colors with icons + text labels',
            detail: 'Separate decorative fill tokens from accessible typography tokens in the design system.',
            tradeoff: 'Requires updating shared tokens across components, delivering lasting beauty AND effortless legibility.',
            consequence: 'Brand team loves the richer warm palette, and color-blind students immediately distinguish pass/warning/error states.',
          },
          {
            id: 'ux-ia-2b',
            title: 'Switch the entire app to stark black-and-white high contrast',
            detail: 'Guarantee maximum possible contrast everywhere.',
            tradeoff: 'Exceeds AAA contrast, yet strips away visual hierarchy and brand warmth unnecessarily.',
            consequence: 'Everything is readable, though stakeholders feel the portal lost its calm editorial identity.',
          },
          {
            id: 'ux-ia-2c',
            title: 'Keep faint text at 14px and only darken headings to pass large-text rules',
            detail: 'Minimize visual changes to body copy.',
            tradeoff: 'Fails WCAG AA for body prose and strains eyes on sunlit laptops.',
            consequence: 'University accessibility review fails re-verification on body text legibility.',
          },
        ],
      },
      {
        id: 'ux-ia-3',
        stageTitle: 'Stage 3 · Making Accessibility Permanent',
        situation:
          'The portal passes re-review cleanly. How do you stop new features from re-introducing accessibility bugs?',
        options: [
          {
            id: 'ux-ia-3a',
            title: 'Bake focus rings, accessible color tokens, and aria-label annotations directly into reusable Figma and React components',
            detail: 'Make the accessible way the default path for every designer and engineer.',
            tradeoff: 'Small upfront component library effort that protects every future screen automatically.',
            consequence: 'Over the next three releases, zero accessibility regressions appear.',
          },
          {
            id: 'ux-ia-3b',
            title: 'Schedule an external accessibility audit once per year',
            detail: 'Let specialists catch issues annually.',
            tradeoff: 'Good external check, yet expensive to fix a year’s worth of regressions all at once.',
            consequence: 'Several keyboard regressions accumulate between annual reviews.',
          },
          {
            id: 'ux-ia-3c',
            title: 'Email a PDF of WCAG guidelines to the product team',
            detail: 'Raise general awareness across disciplines.',
            tradeoff: 'Low effort, yet dense specs rarely change daily habits without component defaults.',
            consequence: 'Good intentions fade within two sprints under deadline pressure.',
          },
        ],
      },
    ],
  },
  {
    id: 'ux-negative-usability-feedback',
    careerId: 'ui-ux-designer',
    careerTitle: 'UI/UX Designer',
    title: 'Responding to Negative Usability-Test Feedback',
    difficulty: 'Foundation',
    skillArea: 'Usability Testing & Iteration',
    brief:
      'You spent two weeks crafting a sleek radial career-wheel navigation. In live testing, 5 out of 6 students call it confusing and struggle to find their saved roadmap.',
    problemStatement:
      'Separate ego from evidence, extract the underlying user mental model, and iterate cleanly without losing sprint momentum.',
    source: 'library',
    stages: [
      {
        id: 'ux-nf-1',
        stageTitle: 'Stage 1 · In the Testing Room',
        situation:
          'Mid-session, a student clicks three wrong icons looking for their roadmap and sighs, "Sorry, I’m probably just bad at this." How do you respond during the test?',
        options: [
          {
            id: 'ux-nf-1a',
            title: 'Reassure them we are testing the design—not them—and ask where they naturally expected Roadmap to live',
            detail: 'Keep the participant comfortable and surface their genuine mental model.',
            tradeoff: 'Requires resisting the urge to explain how clever the wheel is.',
            consequence: 'The student relaxes and reveals they expected a plain top navigation bar with clear labels.',
          },
          {
            id: 'ux-nf-1b',
            title: 'Walk them through how the radial wheel works so they can finish the task',
            detail: 'Show the intended interaction quickly.',
            tradeoff: 'Helps them finish, yet contaminates the usability signal because real users will not have you beside them.',
            consequence: 'They say "oh, cool!" out of politeness, masking how unusable the wheel truly is.',
          },
          {
            id: 'ux-nf-1c',
            title: 'End the session early and recruit more tech-savvy students',
            detail: 'Assume the participant did not match the target audience.',
            tradeoff: 'Protects the original concept briefly, yet guarantees real first-year students will fail after launch.',
            consequence: 'Even CS majors struggle with the unlabeled wheel icons in follow-up sessions.',
          },
        ],
      },
      {
        id: 'ux-nf-2',
        stageTitle: 'Stage 2 · Synthesizing With the Team',
        situation:
          'You now have clear evidence the radial wheel failed. Your PM asks what to do since development starts in 4 days. How do you present the findings?',
        options: [
          {
            id: 'ux-nf-2a',
            title: 'Share two 30-second video clips of real hesitation alongside a simpler labeled navigation prototype',
            detail: 'Show honest evidence and arrive with a pragmatic, testable solution.',
            tradeoff: 'Means letting go of two weeks of visual investment, earning massive credibility with PM and engineering.',
            consequence: 'Engineering celebrates the simpler layout (faster to build!) and quick re-testing hits 6/6 task success.',
          },
          {
            id: 'ux-nf-2b',
            title: 'Keep the radial wheel and add text labels plus a pulsing arrow tutorial',
            detail: 'Salvage the visual centerpiece by patching comprehension.',
            tradeoff: 'Preserves novelty, though still adds spatial friction on narrow laptop screens.',
            consequence: 'Task success rises to 4/6, yet users still describe navigation as unnecessarily busy.',
          },
          {
            id: 'ux-nf-2c',
            title: 'Ask for two extra weeks to invent another novel navigation metaphor',
            detail: 'Aim for something both distinctive and intuitive.',
            tradeoff: 'Could yield a unique signature pattern, yet delays the whole release for an unproven navigation experiment.',
            consequence: 'Stakeholders push back because standard navigation lets students focus on content instead.',
          },
        ],
      },
      {
        id: 'ux-nf-3',
        stageTitle: 'Stage 3 · Updating Your Design Workflow',
        situation:
          'Looking back, spending two weeks polishing pixels before testing cost real time. What habit do you change?',
        options: [
          {
            id: 'ux-nf-3a',
            title: 'Test rough grayscale wireframes with 3–5 students on Day 2 before investing in high-fidelity visual polish',
            detail: 'Validate information architecture when pivots take 20 minutes instead of 2 weeks.',
            tradeoff: 'Early screens look unfinished, yet saves massive rework and emotional attachment.',
            consequence: 'Your next three features validate cleanly in days and ship with high user confidence.',
          },
          {
            id: 'ux-nf-3b',
            title: 'Skip usability testing on tight sprints to avoid last-minute surprises',
            detail: 'Rely on internal team judgment when schedules are short.',
            tradeoff: 'Avoids pre-launch pivots, moving surprises onto live users instead.',
            consequence: 'Post-launch support tickets spike on the very next untested feature.',
          },
          {
            id: 'ux-nf-3c',
            title: 'Present three polished high-fidelity concepts before every test',
            detail: 'Always have backups ready.',
            tradeoff: 'Great backup coverage, though multiplies upfront polish effort by 3x.',
            consequence: 'Design bandwidth gets stretched thin across other roadmap initiatives.',
          },
        ],
      },
    ],
  },
  {
    id: 'ux-competing-concepts',
    careerId: 'ui-ux-designer',
    careerTitle: 'UI/UX Designer',
    title: 'Choosing Between Competing Design Concepts',
    difficulty: 'Intermediate',
    skillArea: 'Concept Evaluation & Systems Thinking',
    brief:
      'For a student internship tracker, Concept A is an editorial spreadsheet table loved by power users; Concept B is a visual Kanban board loved by first-time applicants.',
    problemStatement:
      'Evaluate competing concepts objectively against user needs, data density, and responsive usability instead of personal aesthetic preference.',
    source: 'library',
    stages: [
      {
        id: 'ux-ccon-1',
        stageTitle: 'Stage 1 · Defining Evaluation Criteria',
        situation:
          'Leadership asks which concept is "better." Before arguing visually, what criteria anchor the decision?',
        options: [
          {
            id: 'ux-ccon-1a',
            title: 'Test both prototypes against realistic volume: 3 applications (beginner) AND 40 applications (peak recruiting season)',
            detail: 'Stress-test how each concept scales across real student seasons.',
            tradeoff: 'Takes an extra day of prototyping realistic data, exposing hidden breaking points.',
            consequence: 'Kanban shines for 3–8 applications, while 40 cards cause painful horizontal scrolling; the table stays scannable at 40.',
          },
          {
            id: 'ux-ccon-1b',
            title: 'Pick whichever concept looks more visually distinctive in marketing screenshots',
            detail: 'Optimize for instant visual appeal.',
            tradeoff: 'Great first impression on landing pages, yet may frustrate heavy active users.',
            consequence: 'Kanban wins the screenshot vote, then senior students complain during peak recruiting month.',
          },
          {
            id: 'ux-ccon-1c',
            title: 'Build both views simultaneously for v1 with full customization',
            detail: 'Give every student every possible layout option.',
            tradeoff: 'Maximum flexibility, yet doubles engineering and responsive QA scope before validating core value.',
            consequence: 'Sprint slips by two weeks and subtle state-sync bugs appear between views.',
          },
        ],
      },
      {
        id: 'ux-ccon-2',
        stageTitle: 'Stage 2 · Selecting the Strongest Direction',
        situation:
          'Testing shows 70% of students track 5–25 applications and care most about upcoming deadlines and status at a glance. What do you recommend?',
        options: [
          {
            id: 'ux-ccon-2a',
            title: 'Lead with a clean structured list/table grouped by stage, with clear deadline sorting and a compact stage-count summary bar',
            detail: 'Combine Kanban’s instant stage clarity with a table’s effortless scanning at scale.',
            tradeoff: 'Less playful than dragging cards, yet effortlessly usable on both mobile and desktop at any volume.',
            consequence: 'Both first-time and power-user testers find upcoming deadlines in under 3 seconds.',
          },
          {
            id: 'ux-ccon-2b',
            title: 'Ship the Kanban board only, capping visible cards to 5 per column',
            detail: 'Keep visual stage columns while controlling visual clutter.',
            tradeoff: 'Looks tidy initially, yet hiding cards behind "Show more" buries urgent deadlines.',
            consequence: 'Two test users miss an urgent interview deadline hidden beneath a collapsed column.',
          },
          {
            id: 'ux-ccon-2c',
            title: 'Ship a raw dense spreadsheet grid with 12 visible columns',
            detail: 'Maximize information density for power users.',
            tradeoff: 'Power users love it on wide monitors, yet beginners feel intimidated and mobile breaks horizontally.',
            consequence: 'First-time applicants describe the screen as overwhelming and leave it blank.',
          },
        ],
      },
      {
        id: 'ux-ccon-3',
        stageTitle: 'Stage 3 · Validating Empty & First-Run States',
        situation:
          'With the structured table chosen, new students arrive with 0 tracked applications. How do you make the empty state encouraging?',
        options: [
          {
            id: 'ux-ccon-3a',
            title: 'Show a calm plain-English empty state explaining what gets tracked plus one clear "Add your first application" action',
            detail: 'Guide action cleanly without stuffing the screen with fake sample records.',
            tradeoff: 'Minimal visual decoration, maximizing immediate comprehension and honesty.',
            consequence: '82% of new testers log their first real target company within two minutes.',
          },
          {
            id: 'ux-ccon-3b',
            title: 'Pre-fill 10 fake applications so the table looks full right away',
            detail: 'Show off the populated aesthetic immediately.',
            tradeoff: 'Looks lively, yet confuses students who think those applications are real or spend time deleting clutter.',
            consequence: 'Testers ask "Wait, did I already apply to these?" and struggle clearing dummy rows.',
          },
          {
            id: 'ux-ccon-3c',
            title: 'Show an empty grid header with no explanatory copy',
            detail: 'Keep the UI ultra-clean.',
            tradeoff: 'Minimalist, yet leaves first-time students unsure how to begin.',
            consequence: 'Several testers wonder if the page failed to load.',
          },
        ],
      },
    ],
  },
  {
    id: 'ux-different-user-needs',
    careerId: 'ui-ux-designer',
    careerTitle: 'UI/UX Designer',
    title: 'Designing for Users With Different Needs',
    difficulty: 'Advanced',
    skillArea: 'Multi-Persona UX & Progressive Disclosure',
    brief:
      'Your campus advising platform serves two very different groups: undecided first-year students who feel overwhelmed by jargon, and graduating seniors comparing exact salary bands and technical interview tracks.',
    problemStatement:
      'Serve both beginners and advanced students gracefully in one coherent product without cluttering or dumbing down the experience.',
    source: 'library',
    stages: [
      {
        id: 'ux-dn-1',
        stageTitle: 'Stage 1 · Understanding Divergent Goals',
        situation:
          'Stakeholders want every tool placed right on the homepage so neither group misses anything. What happens if you agree—and what is your alternative?',
        options: [
          {
            id: 'ux-dn-1a',
            title: 'Map each group’s top 2 immediate tasks and propose progressive disclosure anchored by student stage',
            detail: 'Lead with calm orientation for beginners while keeping advanced filters one click away.',
            tradeoff: 'Requires careful information architecture rather than dumping links onto one page.',
            consequence: 'Stakeholders see how a focused entry point serves both groups without cognitive overload.',
          },
          {
            id: 'ux-dn-1b',
            title: 'Design two completely separate websites—one for first-years and one for seniors',
            detail: 'Tailor every screen exclusively per cohort.',
            tradeoff: 'Ultra-custom feel, yet splits brand, engineering, and students whose needs overlap in years 2–3.',
            consequence: 'Sophomores feel stranded between two portals and engineering rejects maintaining duplicate apps.',
          },
          {
            id: 'ux-dn-1c',
            title: 'Put all 14 beginner and senior widgets onto one dashboard homepage',
            detail: 'Guarantee zero clicks to any feature.',
            tradeoff: 'High surface visibility, yet causes severe visual noise and decision paralysis.',
            consequence: 'First-year testers freeze on arrival; seniors still have to hunt past beginner cards.',
          },
        ],
      },
      {
        id: 'ux-dn-2',
        stageTitle: 'Stage 2 · Designing Adaptive Depth',
        situation:
          'How should career detail pages present simple plain-English intros AND deeper technical roadmaps without overwhelming either reader?',
        options: [
          {
            id: 'ux-dn-2a',
            title: 'Lead with a plain-English summary and structured tabs (Overview · Deep Roadmap · Interview Prep)',
            detail: 'Let beginners read calmly while seniors jump straight to advanced tabs in one click.',
            tradeoff: 'Adds clear tab hierarchy, keeping every screen clean and scannable.',
            consequence: 'Usability tests score over 90% satisfaction across both first-year and graduating cohorts.',
          },
          {
            id: 'ux-dn-2b',
            title: 'Hide advanced details behind a locked "Complete Beginner Quiz First" gate',
            detail: 'Enforce linear progression.',
            tradeoff: 'Guides novices tightly, yet infuriates seniors who already know their target role.',
            consequence: 'Graduating seniors immediately abandon the portal because they cannot bypass basics.',
          },
          {
            id: 'ux-dn-2c',
            title: 'Write everything in dense industry terminology with hover tooltips explaining basic terms',
            detail: 'Optimize default copy for seniors.',
            tradeoff: 'Feels pro-grade for seniors, yet forces beginners to hover over dozens of unfamiliar words.',
            consequence: 'First-year students feel intimidated and close the page early.',
          },
        ],
      },
      {
        id: 'ux-dn-3',
        stageTitle: 'Stage 3 · Testing Across Diverse Devices & Contexts',
        situation:
          'Before final sign-off, you realize many first-year students browse on budget phones on crowded buses while seniors compare plans on laptops. What check do you prioritize?',
        options: [
          {
            id: 'ux-dn-3a',
            title: 'Verify narrow 360px mobile ergonomics, legible font sizes, and quick offline-friendly loading alongside desktop',
            detail: 'Design true responsive parity rather than treating mobile as an afterthought.',
            tradeoff: 'Requires tightening table and nav layouts on small viewports.',
            consequence: 'Mobile engagement rises 44% and both cohorts report effortless navigation anywhere.',
          },
          {
            id: 'ux-dn-3b',
            title: 'Display a "Best viewed on desktop" banner on phones',
            detail: 'Focus engineering polish purely on laptop layouts.',
            tradeoff: 'Saves mobile layout effort, while alienating half the student body.',
            consequence: 'Mobile bounce rate stays stubbornly above 65%.',
          },
          {
            id: 'ux-dn-3c',
            title: 'Shrink desktop typography to 11px on mobile so everything fits identically',
            detail: 'Preserve exact visual layout across devices.',
            tradeoff: 'Zero reflow work, yet tiny tap targets and microscopic text fail basic usability.',
            consequence: 'Phone testers constantly mis-tap adjacent links.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. DATA ANALYST (5 SCENARIOS)
  // =========================================================================
  {
    id: 'da-sales-decline',
    careerId: 'data-analyst',
    careerTitle: 'Data Analyst',
    title: 'Investigating a Sudden Sales Decline',
    difficulty: 'Intermediate',
    skillArea: 'Root-Cause SQL Analysis',
    brief:
      'Monday morning’s revenue dashboard shows online course sales fell 22% week-over-week. The marketing lead blames a competitor’s new ad campaign and wants to double ad spend today.',
    problemStatement:
      'Isolate whether the 22% drop is a tracking glitch, funnel break, seasonal shift, or genuine demand loss before spending budget.',
    source: 'library',
    stages: [
      {
        id: 'da-sd-1',
        stageTitle: 'Stage 1 · Verifying the Data Before Theorizing',
        situation:
          'Executives want an explanation by noon. What is your very first diagnostic check?',
        options: [
          {
            id: 'da-sd-1a',
            title: 'Verify ETL pipeline freshness and compare raw payment-processor receipts against dashboard totals',
            detail: 'Confirm whether sales truly dropped or reporting broke.',
            tradeoff: 'Takes 15 minutes before slicing marketing charts, preventing wild goose chases.',
            consequence: 'Raw receipts confirm revenue really fell 22%—ruling out a reporting bug and focusing your hunt on the funnel.',
          },
          {
            id: 'da-sd-1b',
            title: 'Immediately analyze competitor social ad volume from the past week',
            detail: 'Test the marketing lead’s hypothesis right away.',
            tradeoff: 'Directly addresses executive curiosity, though ignores internal conversion breaks.',
            consequence: 'Competitor ads rose slightly, yet you still do not know if your own checkout broke.',
          },
          {
            id: 'da-sd-1c',
            title: 'Build a 12-month time-series forecast model in Python',
            detail: 'Check statistical seasonality across past years.',
            tradeoff: 'Rigorous long-term lens, yet too slow when a broken button might be losing money right now.',
            consequence: 'Two hours pass before you realize last Thursday’s mobile Safari update broke checkout.',
          },
        ],
      },
      {
        id: 'da-sd-2',
        stageTitle: 'Stage 2 · Segmenting to Find the Exact Culprit',
        situation:
          'Real sales dropped starting Thursday 2 PM. Traffic volume is flat! Which SQL breakdown isolates the cause fastest?',
        options: [
          {
            id: 'da-sd-2a',
            title: 'Slice conversion rate by funnel step (view → cart → pay) across device OS, browser, and region before vs. after Thursday 2 PM',
            detail: 'Pinpoint exactly where and for whom conversion collapsed.',
            tradeoff: 'Structured multi-dimensional query requiring clean joins.',
            consequence: 'Boom—desktop conversion is steady, while iOS Safari payment conversion plunged from 6.1% to 0.3% right after Thursday’s deploy!',
          },
          {
            id: 'da-sd-2b',
            title: 'Look only at overall conversion rate by marketing channel (Search, Social, Email)',
            detail: 'See which campaign underperformed.',
            tradeoff: 'Shows every channel down ~22% equally, giving a clue but not identifying the technical culprit.',
            consequence: 'You rule out a single ad channel, though you still need device slicing to spot iOS Safari.',
          },
          {
            id: 'da-sd-2c',
            title: 'Average revenue per customer across the whole month',
            detail: 'Check if basket size shrank.',
            tradeoff: 'Monthly aggregation smears Thursday’s sharp cliff across 30 days.',
            consequence: 'Monthly averages hide the sudden Thursday drop, delaying discovery.',
          },
        ],
      },
      {
        id: 'da-sd-3',
        stageTitle: 'Stage 3 · Delivering an Actionable Finding',
        situation:
          'You found the exact iOS Safari checkout break and saved the company from wasting $15,000 on panicked ads. How do you report this at noon?',
        options: [
          {
            id: 'da-sd-3a',
            title: 'Lead with a 3-sentence headline (cause, revenue impact, immediate action: fix iOS Safari & hold extra ad spend) backed by one clear segmented chart',
            detail: 'Put the decision first and keep SQL details in an appendix.',
            tradeoff: 'Disciplined brevity—leaves out hours of intermediate queries so leaders act immediately.',
            consequence: 'Engineering rolls back the iOS Safari script within 30 minutes and sales rebound that afternoon.',
          },
          {
            id: 'da-sd-3b',
            title: 'Walk executives line-by-line through all 6 SQL queries you ran',
            detail: 'Show complete analytical rigor.',
            tradeoff: 'Transparent methodology, yet buries the urgent action under technical syntax.',
            consequence: 'Executives interrupt halfway asking "So what do we do right now?"',
          },
          {
            id: 'da-sd-3c',
            title: 'Publicly call out engineering in the all-hands channel for breaking checkout',
            detail: 'Make clear marketing was not at fault.',
            tradeoff: 'Assigns sharp accountability, yet creates defensive silos between data and engineering.',
            consequence: 'Engineers become hesitant sharing deploy timestamps quickly in future investigations.',
          },
        ],
      },
    ],
  },
  {
    id: 'da-dataset-errors',
    careerId: 'data-analyst',
    careerTitle: 'Data Analyst',
    title: 'Finding Errors in a Messy Dataset',
    difficulty: 'Foundation',
    skillArea: 'Data Quality & Cleaning',
    brief:
      'You are handed a 120,000-row student scholarship dataset to summarize regional award totals for a board report tomorrow. Quick totals look suspiciously double last year’s budget.',
    problemStatement:
      'Audit the dataset methodically, fix structural anomalies transparently, and document every cleaning rule.',
    source: 'library',
    stages: [
      {
        id: 'da-de-1',
        stageTitle: 'Stage 1 · Profiling Data Integrity',
        situation:
          'Total scholarship dollars sum to $14.2M when actual finance disbursements were $7.1M. What audit checks do you run first?',
        options: [
          {
            id: 'da-de-1a',
            title: 'Check primary-key uniqueness, duplicate award IDs, null distributions, and currency/unit outliers',
            detail: 'Run systematic data profiling before computing any summary stats.',
            tradeoff: 'Delays building charts by 30 minutes, catching silent corruption early.',
            consequence: 'You uncover 58,000 duplicated rows from an unguarded SQL join plus 400 rows recorded in cents instead of dollars!',
          },
          {
            id: 'da-de-1b',
            title: 'Divide every final regional total by 2 so it matches finance’s $7.1M figure',
            detail: 'Apply a quick scaling adjustment to hit deadline.',
            tradeoff: 'Matches the grand total superficially, yet hides uneven duplication across regions and corrupts regional comparisons.',
            consequence: 'One region had 3x duplicates while another had 1x—producing deeply wrong regional allocations.',
          },
          {
            id: 'da-de-1c',
            title: 'Delete the top 5% highest dollar rows as statistical outliers',
            detail: 'Trim extreme values automatically.',
            tradeoff: 'Removes cents-vs-dollars rows, yet also accidentally deletes legitimate full-tuition fellowships.',
            consequence: 'Board members immediately spot missing flagship fellowship awards.',
          },
        ],
      },
      {
        id: 'da-de-2',
        stageTitle: 'Stage 2 · Resolving Ambiguous Records',
        situation:
          'Deduplicating fixes the $7.1M match, except 180 records have blank "Region" values totaling $210,000. How do you handle those blanks?',
        options: [
          {
            id: 'da-de-2a',
            title: 'Cross-reference postal codes if available, and label remaining unresolved rows explicitly as "Unassigned / Missing Region"',
            detail: 'Recover what can be verified and stay 100% transparent about what remains unknown.',
            tradeoff: 'Shows an "Unassigned" bar on the chart, proving intellectual honesty rather than guessing.',
            consequence: 'The board trusts the report completely and tasks operations with fixing missing intake fields.',
          },
          {
            id: 'da-de-2b',
            title: 'Drop all 180 blank-region rows silently so the chart looks clean',
            detail: 'Remove incomplete rows before plotting.',
            tradeoff: 'Tidy visual, yet causes your chart total to disagree with Finance by $210,000.',
            consequence: 'The CFO immediately questions why $210,000 vanished from your totals.',
          },
          {
            id: 'da-de-2c',
            title: 'Assign all 180 rows to the largest region so proportions barely shift',
            detail: 'Impute using the modal category.',
            tradeoff: 'Preserves total dollars, yet fabricates geographic attribution.',
            consequence: 'A regional director catches inflated numbers in their district.',
          },
        ],
      },
      {
        id: 'da-de-3',
        stageTitle: 'Stage 3 · Preventing Repeat Data Corruption',
        situation:
          'Your cleaned report reconciles to the penny. How do you deliver your work so next quarter’s analyst isn’t trapped by the same bugs?',
        options: [
          {
            id: 'da-de-3a',
            title: 'Save a reproducible SQL/Python cleaning script plus a 4-bullet Data Quality Note flagging the upstream join bug',
            detail: 'Make cleaning auditable and help engineering fix the source export.',
            tradeoff: 'Takes 20 extra minutes, turning a one-off rescue into permanent institutional value.',
            consequence: 'Engineering patches the broken join upstream, saving 10 hours every future quarter.',
          },
          {
            id: 'da-de-3b',
            title: 'Email the cleaned Excel file with no notes on what changed',
            detail: 'Deliver clean numbers quietly.',
            tradeoff: 'Fastest close-out, yet nobody learns the upstream export is broken.',
            consequence: 'Next quarter another analyst unknowingly publishes doubled numbers.',
          },
          {
            id: 'da-de-3c',
            title: 'Refuse to deliver any report until engineering fixes the source database',
            detail: 'Insist on pristine upstream pipelines first.',
            tradeoff: 'Strong data-governance stance, yet leaves the board empty-handed for tomorrow’s funding vote.',
            consequence: 'Board delays scholarship approvals by a full month.',
          },
        ],
      },
    ],
  },
  {
    id: 'da-unexpected-trends',
    careerId: 'data-analyst',
    careerTitle: 'Data Analyst',
    title: 'Explaining Unexpected Trends',
    difficulty: 'Intermediate',
    skillArea: 'Statistical Reasoning & Cohort Analysis',
    brief:
      'Overall average study-session length jumped 35% this month, yet student course-completion rates dropped 8%. Leadership is puzzled—more time spent should mean higher completion!',
    problemStatement:
      'Unpack an apparent paradox using cohort and distribution analysis instead of relying on misleading averages.',
    source: 'library',
    stages: [
      {
        id: 'da-ut-1',
        stageTitle: 'Stage 1 · Questioning the Average',
        situation:
          'How could average session time jump +35% while completions drop -8%? What do you inspect first?',
        options: [
          {
            id: 'da-ut-1a',
            title: 'Inspect the distribution (median, p90, outliers) AND segment by new vs. returning students and specific lessons',
            detail: 'Check whether a handful of extreme sessions or one stuck lesson skewed the mean.',
            tradeoff: 'Requires deeper distribution queries rather than glancing at KPI cards.',
            consequence: 'Median session time barely moved—mean spiked because a broken auto-logout left tabs running AND students got stuck for 45 minutes on Lesson 4’s buggy quiz!',
          },
          {
            id: 'da-ut-1b',
            title: 'Celebrate the +35% engagement gain and assume completion will catch up next month',
            detail: 'Treat time-on-site as a leading indicator of future completions.',
            tradeoff: 'Optimistic story, yet confuses friction ("stuck trying to finish") with healthy engagement.',
            consequence: 'Completions fall another 10% next month before anyone checks Lesson 4.',
          },
          {
            id: 'da-ut-1c',
            title: 'Run a correlation coefficient between session length and completion across all users',
            detail: 'Check global linear correlation.',
            tradeoff: 'Statistically tidy, yet Simpson’s paradox across cohorts can mask the exact broken lesson.',
            consequence: 'Overall correlation looks weakly negative without revealing where students are actually stuck.',
          },
        ],
      },
      {
        id: 'da-ut-2',
        stageTitle: 'Stage 2 · Separating Good Engagement From Friction',
        situation:
          'You confirmed two distinct drivers: idle tabs inflating mean duration, plus Lesson 4’s broken quiz trapping students. How do you recalculate a trustworthy engagement metric?',
        options: [
          {
            id: 'da-ut-2a',
            title: 'Cap idle inactivity at 15 minutes, report median active learning time, and pair it alongside lesson-level completion rate',
            detail: 'Use robust statistics and a paired guardrail metric so friction can never masquerade as engagement.',
            tradeoff: 'Headline time-on-site looks smaller on paper, yet finally tells the truth.',
            consequence: 'Curriculum leads immediately fix Lesson 4’s broken hint, and completions rebound +11%.',
          },
          {
            id: 'da-ut-2b',
            title: 'Keep reporting raw mean session length so historical trendlines stay unbroken',
            detail: 'Preserve chart continuity.',
            tradeoff: 'Avoids re-explaining a metric reset, while leaving a noisy vanity metric on leadership dashboards.',
            consequence: 'Every future idle-tab bug keeps triggering false celebrations.',
          },
          {
            id: 'da-ut-2c',
            title: 'Remove session duration from all dashboards entirely',
            detail: 'Track only final course completions.',
            tradeoff: 'Ultra-simple, yet loses early warning signals when students struggle mid-course.',
            consequence: 'You only notice drop-off weeks later when final certificates decline.',
          },
        ],
      },
      {
        id: 'da-ut-3',
        stageTitle: 'Stage 3 · Teaching Stakeholders the Lesson',
        situation:
          'How do you frame this paradox in the weekly product review so the whole team thinks sharper about data?',
        options: [
          {
            id: 'da-ut-3a',
            title: 'Contrast "Mean vs. Median" with a 1-minute Lesson 4 visual showing how friction inflates raw time spent',
            detail: 'Turn a technical nuance into a memorable shared insight.',
            tradeoff: 'Takes care to explain cleanly without jargon.',
            consequence: 'Product managers begin pairing every engagement goal with a completion or satisfaction guardrail.',
          },
          {
            id: 'da-ut-3b',
            title: 'Send a dense statistical paper on Simpson’s paradox and skewed distributions',
            detail: 'Educate teammates thoroughly.',
            tradeoff: 'Academically rich, though busy operators skim past dense math.',
            consequence: 'Few teammates read past page one.',
          },
          {
            id: 'da-ut-3c',
            title: 'Quietly fix the chart definition without telling stakeholders',
            detail: 'Keep leadership shielded from messy metric math.',
            tradeoff: 'Avoids discussion, yet causes alarm when numbers suddenly drop on Monday.',
            consequence: 'The VP emails urgently thinking engagement crashed overnight.',
          },
        ],
      },
    ],
  },
  {
    id: 'da-suitable-metrics',
    careerId: 'data-analyst',
    careerTitle: 'Data Analyst',
    title: 'Choosing Suitable Metrics',
    difficulty: 'Foundation',
    skillArea: 'Metric Design & Experimentation',
    brief:
      'Your campus mentoring app is launching a new AI mentor-matching feature. One lead wants to measure success by "total messages sent"; another suggests "total registered mentors."',
    problemStatement:
      'Design a primary success metric and guardrail metrics that measure genuine student benefit and resist gaming.',
    source: 'library',
    stages: [
      {
        id: 'da-sm-1',
        stageTitle: 'Stage 1 · Critiquing Vanity Metrics',
        situation:
          'Why could optimizing purely for "total messages sent" backfire—and how do you explain it constructively?',
        options: [
          {
            id: 'da-sm-1a',
            title: 'Point out that confusing matches or broken scheduling generate MORE back-and-forth messages, not better mentorship',
            detail: 'Show how activity counts can rise even when user outcomes worsen.',
            tradeoff: 'Challenges a lead’s easy-to-track metric politely with concrete reasoning.',
            consequence: 'The lead immediately sees the flaw and asks what captures real mentoring value instead.',
          },
          {
            id: 'da-sm-1b',
            title: 'Agree to track total messages sent because it is already logged cleanly',
            detail: 'Ship fast with existing instrumentation.',
            tradeoff: 'Zero tracking work, yet incentivizes spammy automated prompts rather than meaningful advice.',
            consequence: 'Messages double via generic greetings while completed mentor sessions stay flat.',
          },
          {
            id: 'da-sm-1c',
            title: 'Propose tracking 18 separate metrics equally on a giant scorecard',
            detail: 'Cover every angle so nothing is missed.',
            tradeoff: 'Comprehensive, yet when 9 metrics go up and 9 go down nobody can make a decision.',
            consequence: 'Post-launch review stalls in endless debate over conflicting charts.',
          },
        ],
      },
      {
        id: 'da-sm-2',
        stageTitle: 'Stage 2 · Selecting Primary + Guardrail Metrics',
        situation:
          'You want ONE North Star launch metric plus TWO guardrails. Which set best reflects genuine mentoring impact?',
        options: [
          {
            id: 'da-sm-2a',
            title: 'Primary: % of matched students who complete a rated-helpful session within 14 days; Guardrails: mentor response time & mentor opt-out rate',
            detail: 'Balances student outcome quality with mentor sustainability.',
            tradeoff: 'Takes 14 days to mature, requiring patience before declaring victory.',
            consequence: 'The team aligns completely—guardrails later catch mentor burnout before top mentors quit.',
          },
          {
            id: 'da-sm-2b',
            title: 'Primary: Number of student signups in week 1; Guardrail: server uptime',
            detail: 'Measure top-of-funnel excitement.',
            tradeoff: 'Fast read on day one, yet says nothing about whether matches actually helped anyone.',
            consequence: 'Signups surge, masking that 65% of matched pairs never hold a single conversation.',
          },
          {
            id: 'da-sm-2c',
            title: 'Primary: Student job placement rate 12 months later',
            detail: 'Measure ultimate long-term career outcome.',
            tradeoff: 'True ultimate goal, yet far too slow and noisy to evaluate a matching algorithm change this quarter.',
            consequence: 'The team flies blind for a full year without actionable product feedback.',
          },
        ],
      },
      {
        id: 'da-sm-3',
        stageTitle: 'Stage 3 · Designing the Evaluation Plan',
        situation:
          'Before launching the new matching algorithm, how do you ensure you can tell whether it truly beat the old system?',
        options: [
          {
            id: 'da-sm-3a',
            title: 'Run a randomized 50/50 A/B test with pre-defined sample size and stop criteria',
            detail: 'Control for seasonal exam weeks and external campus events.',
            tradeoff: 'Holds half of users on the old matcher briefly to gain clean causal proof.',
            consequence: 'After 3 weeks you prove a statistically clear +19% lift in helpful completed sessions.',
          },
          {
            id: 'da-sm-3b',
            title: 'Compare this month’s numbers to last month’s numbers after a 100% launch',
            detail: 'Give everyone the new feature right away.',
            tradeoff: 'Simpler rollout, yet midterm exams or holiday breaks easily confound month-over-month comparisons.',
            consequence: 'Numbers dip during midterms and nobody knows whether the new matcher helped or hurt.',
          },
          {
            id: 'da-sm-3c',
            title: 'Ask 5 enthusiastic beta testers if they liked the new feature',
            detail: 'Collect fast qualitative praise.',
            tradeoff: 'Quick anecdotes, yet tiny self-selected samples rarely predict broad population performance.',
            consequence: 'Hidden matching biases for humanities majors go unnoticed until broad rollout.',
          },
        ],
      },
    ],
  },
  {
    id: 'da-presenting-management',
    careerId: 'data-analyst',
    careerTitle: 'Data Analyst',
    title: 'Presenting Findings to Management',
    difficulty: 'Advanced',
    skillArea: 'Executive Storytelling & Decision Framing',
    brief:
      'Your deep 3-week study shows the company’s flagship campus ambassador program costs $180,000/year but drives 4x fewer retained signups than organic peer referrals—yet the VP who created the program is in the room.',
    problemStatement:
      'Present uncomfortable analytical truth diplomatically, honestly, and constructively so leadership acts on evidence rather than getting defensive.',
    source: 'library',
    stages: [
      {
        id: 'da-pm-1',
        stageTitle: 'Stage 1 · Preparing for Tough Questions',
        situation:
          'Before walking into the executive meeting, what preparation makes your uncomfortable finding bulletproof?',
        options: [
          {
            id: 'da-pm-1a',
            title: 'Pre-brief the VP privately with raw numbers, check for unmeasured brand benefits, and test attribution caveats',
            detail: 'Avoid ambushing a senior stakeholder while verifying you did not miss offline value.',
            tradeoff: 'Takes courage to hold an awkward 1:1 preview, yet turns a potential ambush into joint inquiry.',
            consequence: 'The VP shares one offline event metric you double-check; even adjusted, referrals still outperform 3.2x—and the VP arrives ready to discuss fixes.',
          },
          {
            id: 'da-pm-1b',
            title: 'Keep the findings strictly confidential until the big slide reveal for maximum impact',
            detail: 'Let objective data speak dramatically in the boardroom.',
            tradeoff: 'Feels bold, yet public ambushes trigger instant defensiveness and nitpicking of methodology.',
            consequence: 'The meeting derails into a tense argument over UTM tracking instead of strategy.',
          },
          {
            id: 'da-pm-1c',
            title: 'Soften the numbers so both programs look roughly equal',
            detail: 'Keep organizational harmony intact.',
            tradeoff: 'Avoids tension, yet violates analytical integrity and wastes $180,000 of student-impact budget.',
            consequence: 'Leadership doubles funding to the underperforming program based on blurred evidence.',
          },
        ],
      },
      {
        id: 'da-pm-2',
        stageTitle: 'Stage 2 · Structuring the Executive Deck',
        situation:
          'You have 10 minutes on the agenda. How do you structure your presentation?',
        options: [
          {
            id: 'da-pm-2a',
            title: 'Lead with the clear insight, show 1 clean cost-per-retained-student comparison chart, acknowledge uncertainty honestly, and propose 2 concrete pilot reallocations',
            detail: 'Pair hard truth with constructive forward options.',
            tradeoff: 'Leaves 15 detailed appendix slides out of the main flow unless asked.',
            consequence: 'Executives stay locked in, appreciate the honest confidence ranges, and debate the two options productively.',
          },
          {
            id: 'da-pm-2b',
            title: 'Spend 8 minutes explaining your Python notebooks and SQL joins, revealing the conclusion on slide 18',
            detail: 'Build suspense and establish rigor first.',
            tradeoff: 'Demonstrates hard work, yet loses executive attention before the key decision.',
            consequence: 'Time runs out before leadership can discuss what to do next.',
          },
          {
            id: 'da-pm-2c',
            title: 'Demand shutting down the ambassador program 100% tomorrow',
            detail: 'Push the purest ROI optimization.',
            tradeoff: 'Sharp recommendation, yet ignores whether restructuring ambassadors around peer referrals could capture best of both.',
            consequence: 'Campus partners feel blindsided by an abrupt mid-semester cancellation.',
          },
        ],
      },
      {
        id: 'da-pm-3',
        stageTitle: 'Stage 3 · Following Through After the Vote',
        situation:
          'Leadership decides to shift 40% of ambassador budget into a tracked peer-referral pilot for next term and asks you to measure it.',
        options: [
          {
            id: 'da-pm-3a',
            title: 'Publish a shared 1-page measurement contract agreeing upfront on success thresholds and review dates',
            detail: 'Ensure everyone agrees what "working" means before results arrive.',
            tradeoff: 'Prevents moving goalposts later when results come back.',
            consequence: 'Next term’s review takes 15 calm minutes because metrics and thresholds were pre-aligned.',
          },
          {
            id: 'da-pm-3b',
            title: 'Wait until the end of the term and run an ad-hoc analysis again',
            detail: 'Keep overhead light during the semester.',
            tradeoff: 'Saves setup time, yet misses mid-term tracking breaks.',
            consequence: 'Referral links launch without attribution tags for the first 3 weeks.',
          },
          {
            id: 'da-pm-3c',
            title: 'Hand tracking off completely to the marketing coordinator',
            detail: 'Move on to your next analytics request.',
            tradeoff: 'Frees your calendar, yet risks inconsistent metric definitions.',
            consequence: 'Reported referral numbers mix raw clicks with retained students, muddying the comparison.',
          },
        ],
      },
    ],
  },
];

import type {RealityScenario} from '../types/careerOS.ts';

export const REALITY_SCENARIOS_PART_2: RealityScenario[] = [
  // =========================================================================
  // 5. CYBERSECURITY ANALYST (5 SCENARIOS)
  // =========================================================================
  {
    id: 'sec-suspicious-login',
    careerId: 'cybersecurity-analyst',
    careerTitle: 'Cybersecurity Analyst',
    title: 'Investigating Suspicious Login Activity',
    difficulty: 'Foundation',
    skillArea: 'Identity Triage & Log Analysis',
    brief:
      'At 2:15 AM, your SIEM alerts on an "impossible travel" login: a finance coordinator authenticated from Chicago and then from Bucharest 9 minutes later, followed by an export query.',
    problemStatement:
      'Determine rapidly whether this is a compromised account or a benign VPN anomaly while containing potential exfiltration without destroying forensic evidence.',
    source: 'library',
    stages: [
      {
        id: 'sec-sl-1',
        stageTitle: 'Stage 1 · Verifying the Signal',
        situation:
          'You have the alert open. What evidence do you inspect in the first 3 minutes before deciding how aggressively to act?',
        options: [
          {
            id: 'sec-sl-1a',
            title: 'Check device fingerprint, MFA method, IP reputation (corporate VPN vs. residential proxy), and exact API actions after login',
            detail: 'Distinguish a benign travel/VPN split from true credential theft.',
            tradeoff: 'Takes 3 focused minutes before revoking access, preventing false lockouts while confirming real danger.',
            consequence: 'Logs show an unrecognized Linux user-agent, bypassed push-fatigue MFA retries, and a bulk CSV download attempt—definitely malicious!',
          },
          {
            id: 'sec-sl-1b',
            title: 'Immediately revoke active sessions, lock the account, and preserve auth logs—then investigate',
            detail: 'Prioritize rapid containment when bulk export signals appear.',
            tradeoff: 'Minor disruption if benign, yet stops active data theft within seconds.',
            consequence: 'The attacker’s session dies mid-export, preventing payroll records from leaving the network.',
          },
          {
            id: 'sec-sl-1c',
            title: 'Email the finance coordinator asking if they are using a VPN and wait for their morning reply',
            detail: 'Avoid waking an employee at 2 AM.',
            tradeoff: 'Polite, yet gives an attacker 6 uninterrupted hours inside a finance account.',
            consequence: 'By 8 AM, the attacker has exported vendor bank tables and added a hidden inbox forwarding rule.',
          },
        ],
      },
      {
        id: 'sec-sl-2',
        stageTitle: 'Stage 2 · Checking for Persistence',
        situation:
          'The compromised session is terminated and password reset is queued. What hidden attacker foothold do you hunt for before declaring the account clean?',
        options: [
          {
            id: 'sec-sl-2a',
            title: 'Audit newly added MFA devices, OAuth app grants, API tokens, and email forwarding rules',
            detail: 'Attackers routinely plant secondary access methods that survive a password reset.',
            tradeoff: 'Takes 15 extra minutes of thorough log review, preventing immediate re-entry.',
            consequence: 'You spot and remove an attacker-registered authenticator app plus an inbox rule hiding security notices!',
          },
          {
            id: 'sec-sl-2b',
            title: 'Reset the user’s password and close the ticket immediately',
            detail: 'Return quickly to the rest of the overnight alert queue.',
            tradeoff: 'Fast ticket closure, yet active OAuth tokens or rogue MFA devices can bypass password changes.',
            consequence: 'The attacker quietly re-enters two days later using a persistent OAuth token.',
          },
          {
            id: 'sec-sl-2c',
            title: 'Wipe the coordinator’s laptop remotely without checking cloud identity logs',
            detail: 'Assume local malware caused the breach.',
            tradeoff: 'Aggressive endpoint cleanup, yet misses cloud-side persistence if credentials were phished.',
            consequence: 'The employee loses unsaved local work while the cloud inbox forwarding rule stays active.',
          },
        ],
      },
      {
        id: 'sec-sl-3',
        stageTitle: 'Stage 3 · Hardening Against Repeat Compromise',
        situation:
          'You confirmed the attacker succeeded via MFA push-notification fatigue. What control upgrade do you recommend?',
        options: [
          {
            id: 'sec-sl-3a',
            title: 'Enable number-matching MFA or phishing-resistant FIDO2/passkeys for finance and admin accounts',
            detail: 'Eliminate blind "Approve" taps structurally.',
            tradeoff: 'Requires brief user enrollment, cutting credential-phishing risk dramatically.',
            consequence: 'Subsequent phishing attempts against finance fail completely.',
          },
          {
            id: 'sec-sl-3b',
            title: 'Force 30-day password rotation with complex special symbols',
            detail: 'Increase password complexity policy.',
            tradeoff: 'Traditional checklist step, though modern phishing steals freshly rotated passwords just as easily.',
            consequence: 'Employees start writing predictable incrementing passwords while phishing risk remains.',
          },
          {
            id: 'sec-sl-3c',
            title: 'Block all international IP addresses permanently across the company',
            detail: 'Stop foreign logins at the perimeter.',
            tradeoff: 'Stops some noisy probes, yet attackers simply rent US proxy IPs while traveling staff get locked out.',
            consequence: 'Two executives traveling abroad get locked out while attackers switch to domestic cloud IPs.',
          },
        ],
      },
    ],
  },
  {
    id: 'sec-phishing-incident',
    careerId: 'cybersecurity-analyst',
    careerTitle: 'Cybersecurity Analyst',
    title: 'Responding to a Phishing Incident',
    difficulty: 'Foundation',
    skillArea: 'Email Forensics & Containment',
    brief:
      'An employee forwards a convincing "HR Benefits Update" email they clicked 15 minutes ago. Early telemetry suggests the same email landed in 65 other company inboxes.',
    problemStatement:
      'Contain an active phishing wave across the organization calmly, protect exposed accounts, and avoid blaming employees so future reports keep coming.',
    source: 'library',
    stages: [
      {
        id: 'sec-pi-1',
        stageTitle: 'Stage 1 · Analyzing & Scoping the Campaign',
        situation:
          'You have the reported email. What combination of checks tells you how wide the blast radius really is?',
        options: [
          {
            id: 'sec-pi-1a',
            title: 'Inspect headers/URL in a safe sandbox, query mail logs for all 65 recipients, and check proxy logs for who clicked or submitted credentials',
            detail: 'Measure exposure precisely before purging the message.',
            tradeoff: 'Takes 10 minutes of coordinated log queries, giving exact containment targets.',
            consequence: 'You find 65 recipients, 9 clicks, and 3 employees who actually typed their credentials into the fake page.',
          },
          {
            id: 'sec-pi-1b',
            title: 'Open the phishing link directly in your own browser to see what the page looks like',
            detail: 'Quick visual inspection.',
            tradeoff: 'Fast, yet exposes your analyst workstation to drive-by downloads and confirms active monitoring to the attacker.',
            consequence: 'The attacker’s site triggers a suspicious file download, adding an endpoint alert to your plate.',
          },
          {
            id: 'sec-pi-1c',
            title: 'Send an all-company warning email immediately without purging mailboxes',
            detail: 'Alert everyone fast.',
            tradeoff: 'Raises awareness, though ironically prompts curious staff to open the untouched email to "see what it looks like."',
            consequence: 'Four more employees click the link out of curiosity before mail purge runs.',
          },
        ],
      },
      {
        id: 'sec-pi-2',
        stageTitle: 'Stage 2 · Rapid Containment',
        situation:
          'You know the exact 3 employees who entered passwords and the malicious domain. What sequence contains the incident cleanly?',
        options: [
          {
            id: 'sec-pi-2a',
            title: 'Purge the email from all 65 inboxes, block the domain at DNS/proxy, and revoke sessions + reset credentials for the 3 exposed users immediately',
            detail: 'Close the delivery vector and neutralize stolen passwords simultaneously.',
            tradeoff: 'Briefly interrupts 3 employees’ workflow, preventing full account takeover.',
            consequence: 'All 3 accounts are secured within 12 minutes with zero unauthorized logins occurring.',
          },
          {
            id: 'sec-pi-2b',
            title: 'Reset passwords for all 400 company employees as a precaution',
            detail: 'Maximum sweeping safety.',
            tradeoff: 'Eliminates doubt, yet overwhelms IT help desk and halts company operations unnecessarily when logs already showed 3 clicks.',
            consequence: 'Help desk collapses under 400 reset tickets while deeper investigation stalls.',
          },
          {
            id: 'sec-pi-2c',
            title: 'Only block the sender email address',
            detail: 'Stop future emails from that sender.',
            tradeoff: 'Leaves the 65 delivered emails sitting live in inboxes and leaves the 3 stolen passwords active.',
            consequence: 'An attacker logs into one of the 3 accounts an hour later.',
          },
        ],
      },
      {
        id: 'sec-pi-3',
        stageTitle: 'Stage 3 · Post-Incident Human Culture',
        situation:
          'The employee who originally clicked and reported it feels terrified they are in trouble. How do you follow up?',
        options: [
          {
            id: 'sec-pi-3a',
            title: 'Thank them sincerely for reporting within 15 minutes—their fast alert stopped a wider breach—and strengthen DMARC/external-banner mail filters',
            detail: 'Reward fast reporting while fixing technical controls.',
            tradeoff: 'Builds psychological safety so employees report mistakes immediately instead of hiding them.',
            consequence: 'Employee reporting speed improves across the company, turning staff into an early-warning sensor.',
          },
          {
            id: 'sec-pi-3b',
            title: 'Report the employee to HR for disciplinary action',
            detail: 'Enforce strict accountability for clicking phishing links.',
            tradeoff: 'Signals seriousness, yet teaches staff to hide mistakes silently next time.',
            consequence: 'In a later incident, another worker hides a click for 3 days out of fear.',
          },
          {
            id: 'sec-pi-3c',
            title: 'Close the ticket without any communication back to the reporter',
            detail: 'Keep incident response strictly behind the scenes.',
            tradeoff: 'Saves 5 minutes, yet leaves the reporter anxious and unsure if their report mattered.',
            consequence: 'Staff lose motivation to use the Report Phishing button.',
          },
        ],
      },
    ],
  },
  {
    id: 'sec-prioritizing-vulnerabilities',
    careerId: 'cybersecurity-analyst',
    careerTitle: 'Cybersecurity Analyst',
    title: 'Prioritizing Security Vulnerabilities',
    difficulty: 'Intermediate',
    skillArea: 'Risk-Based Vulnerability Management',
    brief:
      'A Monday scanner run returns 142 findings across your web app: 1 critical RCE flaw in an internet-facing file uploader, 8 high CVEs in an internal offline test server, and 133 medium/low dependency notices.',
    problemStatement:
      'Prioritize patching using real exploitability and exposure context instead of dumping an overwhelming raw scanner PDF on engineering.',
    source: 'library',
    stages: [
      {
        id: 'sec-pv-1',
        stageTitle: 'Stage 1 · Sorting Real Risk From Raw CVSS',
        situation:
          'Engineering only has capacity for 2 security fixes this sprint. How do you rank the 142 findings?',
        options: [
          {
            id: 'sec-pv-1a',
            title: 'Rank by exposure + exploitability + asset sensitivity: put the internet-facing uploader RCE #1, then verify whether any other finding is reachable externally',
            detail: 'Apply risk-based triage (reachability + active exploitation) instead of raw scanner count.',
            tradeoff: 'Takes an hour of manual verification, dramatically focusing engineering effort.',
            consequence: 'You confirm the uploader RCE is actively exploitable in the wild while the 8 internal server CVEs are unreachable behind a closed lab network.',
          },
          {
            id: 'sec-pv-1b',
            title: 'Export all 142 scanner findings into Jira as High Priority tickets',
            detail: 'Ensure complete visibility of every vulnerability.',
            tradeoff: 'Full documentation, yet drowns the real critical RCE inside 141 noisy alerts.',
            consequence: 'Engineers spend two days patching low-risk dev packages while the public RCE stays open.',
          },
          {
            id: 'sec-pv-1c',
            title: 'Patch the 50 easiest medium dependency bumps first to make the total vulnerability chart drop sharply',
            detail: 'Show impressive numerical reduction in the executive dashboard.',
            tradeoff: 'Looks great on a vanity count chart, while leaving the company wide open to immediate compromise.',
            consequence: 'Total findings drop 35%, yet an automated scanner hits the public uploader RCE that weekend.',
          },
        ],
      },
      {
        id: 'sec-pv-2',
        stageTitle: 'Stage 2 · Mitigating While the Patch Is Built',
        situation:
          'Upgrading the file-uploader library requires refactoring code that will take 48 hours. How do you protect production in the meantime?',
        options: [
          {
            id: 'sec-pv-2a',
            title: 'Deploy a compensating WAF rule + strict MIME/extension allowlist today while engineering completes the clean upgrade',
            detail: 'Layer immediate defense-in-depth without breaking legitimate uploads.',
            tradeoff: 'Requires careful WAF testing so valid PDFs aren’t blocked, buying safe time for the real fix.',
            consequence: 'Exploit payloads are blocked at the edge immediately, and engineering ships the clean patch 36 hours later.',
          },
          {
            id: 'sec-pv-2b',
            title: 'Accept the risk silently for 48 hours and hope nobody scans the endpoint',
            detail: 'Avoid temporary workarounds.',
            tradeoff: 'Zero short-term friction, yet public RCEs are probed by automated bots within hours.',
            consequence: 'Suspicious probe traffic hits the uploader before the patch lands.',
          },
          {
            id: 'sec-pv-2c',
            title: 'Shut down the entire student portal for 48 hours during finals week',
            detail: 'Guarantee zero exploitation.',
            tradeoff: '100% safe, yet causes massive campus disruption when only one upload route is affected.',
            consequence: 'University leadership escalates over full outage when disabling uploads alone would have sufficed.',
          },
        ],
      },
      {
        id: 'sec-pv-3',
        stageTitle: 'Stage 3 · Reducing Future Scanner Noise',
        situation:
          'The critical patch is verified live. How do you keep engineering receptive to future security tickets?',
        options: [
          {
            id: 'sec-pv-3a',
            title: 'Configure automated PR dependency checks for critical reachable CVEs and review non-urgent backlog monthly',
            detail: 'Keep alerts high-signal and actionable.',
            tradeoff: 'Requires tuning scanner policies, earning lasting developer partnership.',
            consequence: 'Mean time to remediate critical issues drops from 11 days to under 24 hours.',
          },
          {
            id: 'sec-pv-3b',
            title: 'Block every single Git merge whenever any low-severity scanner warning appears',
            detail: 'Enforce zero-tolerance scanning.',
            tradeoff: 'Very strict, yet false positives stall routine bug fixes and push developers to request bypasses.',
            consequence: 'Developers constantly ask for policy exceptions, eroding trust in security tooling.',
          },
          {
            id: 'sec-pv-3c',
            title: 'Run vulnerability scans only once a year before compliance audits',
            detail: 'Eliminate day-to-day developer friction.',
            tradeoff: 'Quiet sprints, yet leaves critical flaws exposed for months.',
            consequence: 'Multiple critical library flaws go unnoticed for half a year.',
          },
        ],
      },
    ],
  },
  {
    id: 'sec-unusual-network-traffic',
    careerId: 'cybersecurity-analyst',
    careerTitle: 'Cybersecurity Analyst',
    title: 'Investigating Unusual Network Traffic',
    difficulty: 'Advanced',
    skillArea: 'Network Forensics & Anomaly Detection',
    brief:
      'Network monitoring flags a single internal analytics server sending rhythmic 40MB outbound encrypted bursts every 15 minutes to an unfamiliar external IP address since midnight.',
    problemStatement:
      'Distinguish unauthorized command-and-control or data exfiltration from an undocumented legitimate backup job without tipping off a potential intruder.',
    source: 'library',
    stages: [
      {
        id: 'sec-nt-1',
        stageTitle: 'Stage 1 · Quietly Investigating the Destination',
        situation:
          'You see the rhythmic outbound bursts. What non-disruptive investigation step comes first?',
        options: [
          {
            id: 'sec-nt-1a',
            title: 'Check destination IP ownership/threat intel, inspect which local process & cron job owns the socket, and verify recent server deploys',
            detail: 'Correlate network flow with host-level process identity before acting.',
            tradeoff: 'Takes 10 focused minutes, preventing accidentally killing a valid partner sync or tipping off malware.',
            consequence: 'Process inspection reveals a rogue Python script launched from `/tmp` streaming database dumps to an unregistered bulletproof host!',
          },
          {
            id: 'sec-nt-1b',
            title: 'Post in the public #engineering Slack channel asking "Hey, who is sending 40MB to this IP?"',
            detail: 'Crowdsource context rapidly.',
            tradeoff: 'Fast if benign, yet if an insider or compromised Slack account is involved, you tip off the attacker.',
            consequence: 'If malicious, the script could self-delete logs before capture; direct private verification with the server owner is safer.',
          },
          {
            id: 'sec-nt-1c',
            title: 'Reboot the analytics server immediately',
            detail: 'Kill whatever process is running.',
            tradeoff: 'Stops the current burst, yet destroys volatile memory forensics and fails if a cron job restarts the script on boot.',
            consequence: 'Memory evidence vanishes, and the cron job resumes exfiltrating 15 minutes after reboot.',
          },
        ],
      },
      {
        id: 'sec-nt-2',
        stageTitle: 'Stage 2 · Isolating Without Destroying Evidence',
        situation:
          'You confirmed unauthorized exfiltration from `/tmp/sync_helper.py`. How do you contain the host cleanly?',
        options: [
          {
            id: 'sec-nt-2a',
            title: 'Network-isolate the server (block egress except forensic jump host), capture memory/disk snapshot, and rotate database credentials used on that host',
            detail: 'Stop exfiltration immediately while preserving full forensic evidence and invalidating stolen secrets.',
            tradeoff: 'Takes analytics dashboards offline briefly while protecting both data and root-cause evidence.',
            consequence: 'Exfiltration halts cleanly, forensics reveal how the script entered via an exposed SSH key, and database creds are rotated.',
          },
          {
            id: 'sec-nt-2b',
            title: 'Delete `/tmp/sync_helper.py` and keep the server running normally',
            detail: 'Remove the bad file with zero downtime.',
            tradeoff: 'No analytics outage, yet leaves the underlying entry point and stolen DB credentials wide open.',
            consequence: 'The intruder re-uploads a renamed script six hours later using the same SSH key.',
          },
          {
            id: 'sec-nt-2c',
            title: 'Delete the entire cloud VM instance immediately',
            detail: 'Eradicate the compromised machine completely.',
            tradeoff: 'Stops the host instantly, yet destroys all forensic clues needed to determine what data was stolen for breach notifications.',
            consequence: 'Legal and leadership cannot confirm which exact tables left the network.',
          },
        ],
      },
      {
        id: 'sec-nt-3',
        stageTitle: 'Stage 3 · Tightening Egress Controls',
        situation:
          'The compromised host is rebuilt cleanly from trusted images. What architectural guardrail prevents silent outbound exfiltration next time?',
        options: [
          {
            id: 'sec-nt-3a',
            title: 'Enforce strict outbound egress allowlists on database/analytics subnets plus short-lived IAM credentials instead of static SSH keys',
            detail: 'Apply least-privilege network and identity boundaries.',
            tradeoff: 'Requires registering approved external destinations, massively shrinking exfiltration pathways.',
            consequence: 'Unauthorized outbound destinations are blocked by default and audited automatically.',
          },
          {
            id: 'sec-nt-3b',
            title: 'Turn up SIEM alert volume on every outbound connection over 1MB',
            detail: 'Monitor everything closely.',
            tradeoff: 'Catches lots of traffic, yet creates hundreds of daily false alarms that exhaust analysts.',
            consequence: 'Alert fatigue spikes within a week.',
          },
          {
            id: 'sec-nt-3c',
            title: 'Rely on quarterly antivirus scans of `/tmp`',
            detail: 'Keep network rules wide open for convenience.',
            tradeoff: 'Zero workflow friction, yet misses live custom scripts for up to 90 days.',
            consequence: 'Outbound exfiltration risk remains fundamentally unchanged.',
          },
        ],
      },
    ],
  },
  {
    id: 'sec-data-breach',
    careerId: 'cybersecurity-analyst',
    careerTitle: 'Cybersecurity Analyst',
    title: 'Handling a Potential Data Breach',
    difficulty: 'Advanced',
    skillArea: 'Incident Command & Compliance Communication',
    brief:
      'A researcher responsibly emails `security@` proving an improperly configured cloud storage bucket exposed 1,400 student resume PDFs publicly for 6 days.',
    problemStatement:
      'Verify and close the exposure immediately, investigate access logs accurately, and coordinate honest legal/student communication.',
    source: 'library',
    stages: [
      {
        id: 'sec-db-1',
        stageTitle: 'Stage 1 · Immediate Verification & Lockdown',
        situation:
          'You receive the researcher’s proof-of-concept URL. What do you execute in the first 15 minutes?',
        options: [
          {
            id: 'sec-db-1a',
            title: 'Confirm the misconfiguration, lock the bucket private immediately, check for sibling misconfigured buckets, and enable/preserve access logs',
            detail: 'Stop exposure right away while checking whether other buckets share the same template flaw.',
            tradeoff: 'Requires rapid coordination with cloud engineering so legitimate app downloads switch to signed URLs smoothly.',
            consequence: 'Public exposure closes within 8 minutes, and you also catch one staging bucket sharing the same flawed policy.',
          },
          {
            id: 'sec-db-1b',
            title: 'Spend two hours drafting an executive briefing before changing bucket permissions',
            detail: 'Get leadership approval before modifying production cloud settings.',
            tradeoff: 'Respects hierarchy, yet leaves 1,400 student resumes publicly readable for two unnecessary hours.',
            consequence: 'Additional automated crawlers index files while waiting on meeting sign-off.',
          },
          {
            id: 'sec-db-1c',
            title: 'Delete the entire storage bucket immediately so nothing can be downloaded',
            detail: 'Eliminate exposure totally.',
            tradeoff: 'Closes leak instantly, yet permanently destroys student-uploaded resumes and access metadata.',
            consequence: 'Students lose uploaded documents and recovery requires slow backup restoration.',
          },
        ],
      },
      {
        id: 'sec-db-2',
        stageTitle: 'Stage 2 · Assessing True Exposure & Escalating',
        situation:
          'The bucket is private. Access logs show the researcher accessed 3 files and one unknown IP downloaded 42 files over the 6 days. Some leaders want to stay quiet because "it was only 42 files." How do you advise?',
        options: [
          {
            id: 'sec-db-2a',
            title: 'Present exact log facts to Legal & Leadership immediately, recommend transparent notification to affected students, and thank the researcher',
            detail: 'Base breach response on verified evidence, legal obligations, and student trust.',
            tradeoff: 'Uncomfortable public transparency, yet prevents far worse regulatory and reputational fallout from a cover-up.',
            consequence: 'Legal confirms notification is required; affected students receive clear, honest guidance and appreciate the integrity.',
          },
          {
            id: 'sec-db-2b',
            title: 'Agree to keep the incident internal since no passwords or credit cards were exposed',
            detail: 'Avoid alarming students over resume PDFs.',
            tradeoff: 'Avoids short-term embarrassment, yet exposes the organization to severe compliance penalties and broken trust if leaked later.',
            consequence: 'Three weeks later the researcher publishes disclosure notes, triggering a much bigger trust crisis.',
          },
          {
            id: 'sec-db-2c',
            title: 'Post an immediate public tweet yourself before Legal verifies which exact students were impacted',
            detail: 'Prioritize instant radical transparency.',
            tradeoff: 'Well-intentioned, yet unverified public statements spread panic and inaccurate facts.',
            consequence: 'All 10,000 students panic thinking financial data leaked when only 42 resumes were accessed.',
          },
        ],
      },
      {
        id: 'sec-db-3',
        stageTitle: 'Stage 3 · Preventing Misconfigured Buckets Forever',
        situation:
          'Incident response wraps up cleanly. What technical safeguard prevents public storage mistakes permanently?',
        options: [
          {
            id: 'sec-db-3a',
            title: 'Enforce organization-wide "Block Public Access" cloud policies + automated IaC policy checks in CI',
            detail: 'Make accidental public buckets structurally impossible without explicit security approval.',
            tradeoff: 'Adds a clear exception workflow for genuinely public assets while securing sensitive data by default.',
            consequence: 'Two accidental misconfigurations in future PRs are blocked automatically before ever reaching cloud.',
          },
          {
            id: 'sec-db-3b',
            title: 'Remind engineers via email to double-check bucket checkboxes',
            detail: 'Rely on developer care.',
            tradeoff: 'Zero engineering setup, yet human checkbox errors inevitably repeat.',
            consequence: 'Another public bucket slips through six months later.',
          },
          {
            id: 'sec-db-3c',
            title: 'Stop allowing students to upload resumes altogether',
            detail: 'Eliminate the feature to eliminate risk.',
            tradeoff: 'Removes storage risk, while crippling core student career workflows.',
            consequence: 'Students lose a key career-prep capability unnecessarily.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 6. AI/ML ENGINEER (5 SCENARIOS)
  // =========================================================================
  {
    id: 'ml-biased-training-data',
    careerId: 'ai-ml-engineer',
    careerTitle: 'AI/ML Engineer',
    title: 'Handling Biased Training Data',
    difficulty: 'Intermediate',
    skillArea: 'ML Fairness & Data Auditing',
    brief:
      'Your resume-screening assistant achieves 89% overall accuracy on historical hiring records, yet subgroup auditing reveals it ranks candidates from non-traditional universities 34% lower even with identical skills and projects.',
    problemStatement:
      'Diagnose the source of historical bias and redesign training, features, or product framing rather than shipping an unfair automated filter.',
    source: 'library',
    stages: [
      {
        id: 'ml-bt-1',
        stageTitle: 'Stage 1 · Diagnosing Where Bias Entered',
        situation:
          'Simply removing the "University Name" column barely changed the 34% gap! Why—and what do you investigate next?',
        options: [
          {
            id: 'ml-bt-1a',
            title: 'Audit proxy features (zip codes, club names, formatting styles) AND check historical label bias in past human hiring decisions',
            detail: 'Understand both correlated proxy variables and whether historical labels themselves reflected past bias.',
            tradeoff: 'Delays launch while uncovering structural truth instead of cosmetic "fairness through unawareness."',
            consequence: 'You find historical hiring came 85% from 6 feeder schools—the model learned prestige proxies, not actual job performance!',
          },
          {
            id: 'ml-bt-1b',
            title: 'Assume dropping University Name solved fairness and rely on the 89% overall accuracy',
            detail: 'Move straight to production rollout.',
            tradeoff: 'Hits deadline, yet silently automates past hiring inequity.',
            consequence: 'Audit journalists and students quickly uncover systematic bias against community-college and state-school applicants.',
          },
          {
            id: 'ml-bt-1c',
            title: 'Train a much larger deep neural network hoping extra capacity fixes the gap',
            detail: 'Increase model complexity.',
            tradeoff: 'Higher compute cost—and larger models often memorize subtle proxy biases even more sharply.',
            consequence: 'Overall accuracy ticks up 1% while the subgroup disparity widens to 38%.',
          },
        ],
      },
      {
        id: 'ml-bt-2',
        stageTitle: 'Stage 2 · Redesigning Safely',
        situation:
          'Historical labels are clearly skewed toward past feeder schools. How do you change the ML system design?',
        options: [
          {
            id: 'ml-bt-2a',
            title: 'Pivot from an opaque auto-reject ranker to a transparent skill-evidence matcher evaluated on structured blind rubrics with subgroup parity checks',
            detail: 'Align the ML task with verifiable skills and keep humans accountable for decisions.',
            tradeoff: 'Requires building a curated blind evaluation set with recruiters, producing a genuinely fair and useful tool.',
            consequence: 'Subgroup disparity drops below 3%, recruiters understand every match reason, and diverse qualified candidates surface cleanly.',
          },
          {
            id: 'ml-bt-2b',
            title: 'Add an arbitrary post-hoc bonus score to non-traditional schools without fixing features',
            detail: 'Force equal pass rates mathematically at the output layer.',
            tradeoff: 'Quick metric balance, yet leaves flawed proxy reasoning intact and creates brittle calibration.',
            consequence: 'Recruiters lose trust when irrelevant matches get artificially boosted.',
          },
          {
            id: 'ml-bt-2c',
            title: 'Collect 10x more historical resumes from the exact same hiring pipeline',
            detail: 'Add more data volume.',
            tradeoff: 'More samples from a biased distribution simply reinforce the same bias with higher confidence.',
            consequence: 'Training cost triples while the 34% gap remains unchanged.',
          },
        ],
      },
      {
        id: 'ml-bt-3',
        stageTitle: 'Stage 3 · Ongoing Governance',
        situation:
          'Before release, what transparency and monitoring practice do you attach to the system?',
        options: [
          {
            id: 'ml-bt-3a',
            title: 'Publish a concise Model Card documenting limitations, intended use (assistive, never auto-reject), and automated quarterly subgroup audits',
            detail: 'Make fairness measurable and visible over time.',
            tradeoff: 'Adds light ongoing audit cadence, protecting candidates and company integrity.',
            consequence: 'Partner universities adopt the tool specifically because its fairness guardrails are transparent.',
          },
          {
            id: 'ml-bt-3b',
            title: 'Run fairness checks once at launch and never revisit them',
            detail: 'Treat fairness as a one-time pre-launch gate.',
            tradeoff: 'Lower maintenance, yet shifting applicant pools can re-introduce skew over time.',
            consequence: 'A year later, new international resume formats begin getting underscored unnoticed.',
          },
          {
            id: 'ml-bt-3c',
            title: 'Hide model scoring logic completely as proprietary trade secret',
            detail: 'Avoid outside scrutiny.',
            tradeoff: 'Avoids immediate questions, yet undermines trust with students and reviewers.',
            consequence: 'Career centers refuse to deploy an unexplained black-box screener.',
          },
        ],
      },
    ],
  },
  {
    id: 'ml-inaccurate-model',
    careerId: 'ai-ml-engineer',
    careerTitle: 'AI/ML Engineer',
    title: 'Improving an Inaccurate Prediction Model',
    difficulty: 'Foundation',
    skillArea: 'Error Analysis & Feature Engineering',
    brief:
      'Your student-dropout early-warning classifier gets 93% accuracy on training notebooks, yet drops to 61% F1 on real semester test data.',
    problemStatement:
      'Diagnose overfitting, leakage, or missing signal methodically instead of blindly tuning hyperparameters.',
    source: 'library',
    stages: [
      {
        id: 'ml-im-1',
        stageTitle: 'Stage 1 · Performing Systematic Error Analysis',
        situation:
          'Train score is 93%; validation score is 61%. What diagnostic step reveals the real bottleneck fastest?',
        options: [
          {
            id: 'ml-im-1a',
            title: 'Inspect learning curves, audit train/test split for time leakage, and manually read 30 worst false negatives and false positives',
            detail: 'Look at actual mistakes before touching model architecture.',
            tradeoff: 'Feels less flashy than trying new neural nets, yet almost always reveals the highest-leverage fix.',
            consequence: 'You spot two huge issues: random splitting leaked future final-exam features, and missing attendance records were filled with zeros!',
          },
          {
            id: 'ml-im-1b',
            title: 'Run a 500-trial grid search over hyperparameters on the current dataset',
            detail: 'Optimize tree depth and learning rate exhaustively.',
            tradeoff: 'Burns hours of compute tuning noise caused by broken missing-value encoding.',
            consequence: 'Validation F1 creeps from 61% to 62.5%—barely moving the needle.',
          },
          {
            id: 'ml-im-1c',
            title: 'Swap Gradient Boosting for a giant Transformer model right away',
            detail: 'Use a more powerful architecture.',
            tradeoff: 'Higher latency and cost, while overfitting tabular data even harder.',
            consequence: 'Training score hits 99% while real test F1 drops to 57%.',
          },
        ],
      },
      {
        id: 'ml-im-2',
        stageTitle: 'Stage 2 · Fixing Data Representation & Splits',
        situation:
          'You caught the leakage and bad zero-imputation. Which iteration plan moves real performance forward most cleanly?',
        options: [
          {
            id: 'ml-im-2a',
            title: 'Use strict semester-based temporal splits, add explicit "missingness" flags, and engineer trend features (week-over-week homework drop)',
            detail: 'Mirror true deployment timing and capture trajectory signals.',
            tradeoff: 'Honest temporal validation initially looks humbler, yet finally generalizes to real students.',
            consequence: 'Real future-semester F1 climbs from 61% to 81% using a fast, interpretable model!',
          },
          {
            id: 'ml-im-2b',
            title: 'Drop every student row that has any missing attendance value',
            detail: 'Train only on complete rows.',
            tradeoff: 'Clean training data, yet students who stop attending are the exact ones most at risk of dropping out!',
            consequence: 'The model misses 70% of at-risk students in production.',
          },
          {
            id: 'ml-im-2c',
            title: 'Keep random splitting because cross-validation scores looked higher',
            detail: 'Preserve higher benchmark metrics.',
            tradeoff: 'Looks impressive in slides, yet fails catastrophically every real semester.',
            consequence: 'Advisors lose confidence in the alerts within two weeks.',
          },
        ],
      },
      {
        id: 'ml-im-3',
        stageTitle: 'Stage 3 · Calibrating Actionable Outputs',
        situation:
          'Advisors can only reach out personally to 40 students per week. How should your model deliver predictions?',
        options: [
          {
            id: 'ml-im-3a',
            title: 'Output calibrated risk probabilities plus top 2 human-readable contributing signals so advisors prioritize the highest-need 40 students',
            detail: 'Connect model calibration directly to real advisor capacity.',
            tradeoff: 'Requires probability calibration and explainability work, multiplying real-world utility.',
            consequence: 'Advisors reach struggling students three weeks earlier with tailored support.',
          },
          {
            id: 'ml-im-3b',
            title: 'Output bare binary 0/1 flags for all 300 flagged students',
            detail: 'Keep the API response minimal.',
            tradeoff: 'Simple output, yet advisors have no idea which 40 of the 300 need help first or why.',
            consequence: 'Advisors feel overwhelmed and revert to manual spreadsheets.',
          },
          {
            id: 'ml-im-3c',
            title: 'Automatically email warning notices to flagged students with zero human review',
            detail: 'Scale outreach infinitely.',
            tradeoff: 'Zero advisor workload, yet false positives scare thriving students with robotic warnings.',
            consequence: 'Several high-performing students complain about alarming automated dropout emails.',
          },
        ],
      },
    ],
  },
  {
    id: 'ml-evaluation-metric',
    careerId: 'ai-ml-engineer',
    careerTitle: 'AI/ML Engineer',
    title: 'Choosing an Appropriate Evaluation Metric',
    difficulty: 'Foundation',
    skillArea: 'Evaluation & Cost-Sensitive ML',
    brief:
      'You are building a scholarship-fraud detector where only 0.5% of applications are fraudulent. A teammate celebrates a model achieving 99.5% accuracy!',
    problemStatement:
      'Expose the imbalanced-accuracy trap and align model evaluation with real false-positive and false-negative costs.',
    source: 'library',
    stages: [
      {
        id: 'ml-em-1',
        stageTitle: 'Stage 1 · Spotting the Metric Illusion',
        situation:
          'Why is 99.5% accuracy misleading on a 0.5% fraud dataset?',
        options: [
          {
            id: 'ml-em-1a',
            title: 'Show that a trivial "predict Not Fraud for everyone" dummy classifier ALSO scores 99.5% accuracy while catching 0% of fraud',
            detail: 'Compare against a naive baseline immediately.',
            tradeoff: 'Simple sanity check that resets team expectations honestly.',
            consequence: 'Checking the confusion matrix reveals the model caught only 4% of actual fraud cases!',
          },
          {
            id: 'ml-em-1b',
            title: 'Celebrate 99.5% and aim for 99.8% accuracy next sprint',
            detail: 'Keep pushing the primary headline number.',
            tradeoff: 'Feels encouraging, yet drives zero real fraud detection.',
            consequence: 'Fraud passes completely undetected after launch.',
          },
          {
            id: 'ml-em-1c',
            title: 'Oversample fraud cases in the test set to 50/50 so accuracy looks balanced',
            detail: 'Artificially balance the evaluation dataset.',
            tradeoff: 'Makes accuracy intuitive, yet falsifies real-world precision and hides false-alarm floods.',
            consequence: 'In production, false alarms overwhelm reviewers 20-to-1.',
          },
        ],
      },
      {
        id: 'ml-em-2',
        stageTitle: 'Stage 2 · Selecting Cost-Aligned Metrics',
        situation:
          'Reviewing one flagged application costs 10 minutes of staff time; missing a fraudulent award loses $5,000; falsely blocking a legitimate needy student causes major harm. Which metric suite fits?',
        options: [
          {
            id: 'ml-em-2a',
            title: 'Track PR-AUC overall, plus Precision & Recall at the specific threshold matching reviewer bandwidth—routing flagged cases to human review',
            detail: 'Evaluate on realistic imbalanced distributions tied to actual operational thresholds.',
            tradeoff: 'Requires setting a thoughtful operating point with operations rather than a single magic number.',
            consequence: 'At the chosen threshold, reviewers catch 78% of fraud with manageable review volume and zero automatic student rejections.',
          },
          {
            id: 'ml-em-2b',
            title: 'Optimize purely for 100% Recall regardless of Precision',
            detail: 'Never let a single fraud case slip through.',
            tradeoff: 'Catches every bad actor, yet flags 60% of innocent students and grinds scholarship processing to a halt.',
            consequence: 'Legitimate students face 4-week delays waiting for manual clearance.',
          },
          {
            id: 'ml-em-2c',
            title: 'Optimize purely for 100% Precision regardless of Recall',
            detail: 'Ensure zero false alarms.',
            tradeoff: 'Reviewers never waste a minute, yet the model only flags the most obvious 10% of fraud.',
            consequence: '90% of sophisticated fraudulent claims slip through untouched.',
          },
        ],
      },
      {
        id: 'ml-em-3',
        stageTitle: 'Stage 3 · Communicating Trade-Offs Clearly',
        situation:
          'Leadership asks for one crisp slider to adjust sensitivity during peak application week. How do you design the review?',
        options: [
          {
            id: 'ml-em-3a',
            title: 'Present a clean Precision-Recall trade-off table showing "flags per 1,000 apps" vs. "estimated fraud caught" at 3 candidate thresholds',
            detail: 'Translate abstract ML curves into concrete staffing and dollar trade-offs.',
            tradeoff: 'Takes 20 minutes to build, empowering non-technical leaders to pick an informed policy.',
            consequence: 'Operations selects the middle threshold with clear eyes and realistic staffing.',
          },
          {
            id: 'ml-em-3b',
            title: 'Show raw ROC-AUC curves without translating into operational counts',
            detail: 'Keep the presentation mathematically pure.',
            tradeoff: 'Technically standard, yet ROC-AUC looks misleadingly rosy (0.98) on heavily imbalanced data.',
            consequence: 'Leadership is blindsided by actual weekly review workloads.',
          },
          {
            id: 'ml-em-3c',
            title: 'Hardcode 0.50 as the probability threshold because it is the library default',
            detail: 'Skip threshold tuning.',
            tradeoff: 'Fastest code, yet 0.50 is rarely optimal on 0.5% base-rate problems.',
            consequence: 'The model flags almost nothing in production.',
          },
        ],
      },
    ],
  },
  {
    id: 'ml-performance-degradation',
    careerId: 'ai-ml-engineer',
    careerTitle: 'AI/ML Engineer',
    title: 'Investigating Model Performance Degradation',
    difficulty: 'Advanced',
    skillArea: 'MLOps & Drift Monitoring',
    brief:
      'Your deployed internship-recommendation model worked great for four months, but click-through and match satisfaction fell steadily by 24% over the past three weeks with zero code changes.',
    problemStatement:
      'Isolate silent data drift, upstream pipeline breaks, or user behavior shifts and design a resilient recovery.',
    source: 'library',
    stages: [
      {
        id: 'ml-pd-1',
        stageTitle: 'Stage 1 · Auditing Upstream Inputs vs. Concept Drift',
        situation:
          'No model weights changed. Where do you look first to explain a steady 3-week drop?',
        options: [
          {
            id: 'ml-pd-1a',
            title: 'Compare live feature distributions and null rates against training baselines while checking upstream schema or taxonomy changes',
            detail: 'Rule out silent data-pipeline corruption before assuming the world changed.',
            tradeoff: 'Methodical check taking 20 minutes that catches 80% of real production ML failures.',
            consequence: 'Aha! Partner job feeds renamed "remote_ok" from `true/false` to `"hybrid"/"remote"` three weeks ago—so the parser started feeding 100% zeros!',
          },
          {
            id: 'ml-pd-1b',
            title: 'Trigger an automatic full model retrain on the last 3 weeks of data right away',
            detail: 'Adapt quickly to recent behavior.',
            tradeoff: 'Fast reflex, yet retraining on corrupted zero-filled features permanently bakes the bug into new weights.',
            consequence: 'The freshly retrained model ignores remote preferences completely.',
          },
          {
            id: 'ml-pd-1c',
            title: 'Roll back to the previous model version from 6 months ago',
            detail: 'Test whether an older artifact behaves better.',
            tradeoff: 'Easy experiment, yet older models also break on the renamed upstream schema.',
            consequence: 'Performance stays depressed by 24%.',
          },
        ],
      },
      {
        id: 'ml-pd-2',
        stageTitle: 'Stage 2 · Recovering Cleanly',
        situation:
          'You found the renamed `remote_ok` field AND noticed summer internship postings shifted heavily toward AI/climate roles not well represented 6 months ago. What recovery sequence do you run?',
        options: [
          {
            id: 'ml-pd-2a',
            title: 'Fix the feature parser + backfill the past 3 weeks cleanly first, verify recovery, then schedule a controlled retrain with fresh role embeddings',
            detail: 'Fix the data bug independently before changing model weights so you can measure each effect cleanly.',
            tradeoff: 'Two disciplined steps instead of one rushed push, preventing confounded results.',
            consequence: 'Parser fix restores 18% immediately; the clean retrain adds another +9% lift on emerging roles.',
          },
          {
            id: 'ml-pd-2b',
            title: 'Fix the parser, switch embedding models, and change ranking weights all in one deploy',
            detail: 'Maximize improvement in a single release.',
            tradeoff: 'Saves one deploy cycle, yet if metrics dip you cannot tell which of the 3 changes broke it.',
            consequence: 'Latency spikes unexpectedly and rolling back undoes the parser fix too.',
          },
          {
            id: 'ml-pd-2c',
            title: 'Hardcode a temporary keyword boost for "Remote" jobs forever',
            detail: 'Patch the symptom quickly.',
            tradeoff: 'Fast fix today, yet breaks whenever partners add new location labels.',
            consequence: 'Brittle rule piles up tech debt across the ranking stack.',
          },
        ],
      },
      {
        id: 'ml-pd-3',
        stageTitle: 'Stage 3 · Preventing Silent Drift',
        situation:
          'Why did it take 3 weeks to notice a broken feature? What guardrail do you put in place?',
        options: [
          {
            id: 'ml-pd-3a',
            title: 'Add automated schema validation and daily feature-distribution/null-rate drift alerts before inference',
            detail: 'Detect broken upstream feeds in hours instead of weeks.',
            tradeoff: 'Light MLOps setup that protects every downstream model automatically.',
            consequence: 'Next month when a feed changes salary currency format, alerts catch it in 20 minutes.',
          },
          {
            id: 'ml-pd-3b',
            title: 'Retrain the model blindly every single night via cron',
            detail: 'Keep weights constantly fresh.',
            tradeoff: 'Expensive compute—and without schema validation, nightly retrains automate garbage-in garbage-out.',
            consequence: 'A silent upstream bug poisons production weights overnight.',
          },
          {
            id: 'ml-pd-3c',
            title: 'Ask product managers to manually eyeball recommendations every Friday',
            detail: 'Use human spot checks.',
            tradeoff: 'Good qualitative sanity check, yet misses subtle cohort degradation.',
            consequence: 'Busy weeks skip manual checks and regressions slip through.',
          },
        ],
      },
    ],
  },
  {
    id: 'ml-accuracy-vs-cost',
    careerId: 'ai-ml-engineer',
    careerTitle: 'AI/ML Engineer',
    title: 'Balancing Model Accuracy and Computational Cost',
    difficulty: 'Advanced',
    skillArea: 'Inference Efficiency & Architecture',
    brief:
      'Your new AI essay-feedback pipeline uses the largest frontier reasoning model on every keystroke-triggered check. Quality scores 94/100, yet monthly API + GPU costs are projected at 8x budget and latency averages 6.5 seconds.',
    problemStatement:
      'Bring latency under 1.5 seconds and costs within budget while preserving the feedback quality students actually feel.',
    source: 'library',
    stages: [
      {
        id: 'ml-ac-1',
        stageTitle: 'Stage 1 · Profiling Where Cost & Latency Go',
        situation:
          'Finance says costs must drop by 70% before campus-wide launch. What analysis comes first?',
        options: [
          {
            id: 'ml-ac-1a',
            title: 'Break down request types and evaluate a fast/lightweight model vs. the heavy model across simple grammar checks vs. deep structural critiques',
            detail: 'Check whether every request truly needs the heaviest model.',
            tradeoff: 'Takes half a day of systematic benchmarking across real student essays.',
            consequence: 'Benchmarking shows 75% of checks are simple clarity/grammar checks where a fast model scores 92/100 at 1/10th the cost and 0.6s latency!',
          },
          {
            id: 'ml-ac-1b',
            title: 'Cut student usage strictly to 2 feedback checks per semester',
            detail: 'Cap usage directly to stay on budget.',
            tradeoff: 'Instant cost cap, yet destroys the iterative drafting experience students love.',
            consequence: 'Student engagement plunges because nobody can revise drafts freely.',
          },
          {
            id: 'ml-ac-1c',
            title: 'Switch everything blindly to the cheapest smallest model without evaluating quality',
            detail: 'Hit budget immediately.',
            tradeoff: 'Slashes costs 90%, yet deep career-story feedback becomes shallow and generic.',
            consequence: 'Students notice generic advice immediately and stop trusting the tool.',
          },
        ],
      },
      {
        id: 'ml-ac-2',
        stageTitle: 'Stage 2 · Designing a Tiered Architecture',
        situation:
          'You proved fast models excel at quick edits while deeper models shine on full structural reviews. How do you architect the production flow?',
        options: [
          {
            id: 'ml-ac-2a',
            title: 'Use tiered routing + caching: fast lightweight model for live paragraph checks, deeper model on explicit "Deep Review" clicks, plus prompt compaction',
            detail: 'Match compute weight directly to task complexity and user intent.',
            tradeoff: 'Slightly more orchestration logic, delivering sub-second everyday speed AND top-tier deep reviews within budget.',
            consequence: 'Costs fall 74%, median latency drops to 0.8s, and overall user satisfaction actually RISES because feedback feels snappy!',
          },
          {
            id: 'ml-ac-2b',
            title: 'Run the heavy model in an overnight batch queue so students receive feedback the next morning',
            detail: 'Use off-peak discounted compute.',
            tradeoff: 'Cuts cost 50%, yet breaks interactive writing flow when students are revising tonight.',
            consequence: 'Most students submit applications before overnight feedback arrives.',
          },
          {
            id: 'ml-ac-2c',
            title: 'Keep the heavy model everywhere and ask leadership to raise student subscription fees',
            detail: 'Pass infrastructure cost to users.',
            tradeoff: 'Preserves simplest code, yet prices out budget-conscious students.',
            consequence: 'Signups drop 60% after the price hike.',
          },
        ],
      },
      {
        id: 'ml-ac-3',
        stageTitle: 'Stage 3 · Controlling Future Cost Surprises',
        situation:
          'The tiered pipeline launches smoothly. What safeguard ensures a prompt tweak or traffic burst never blows up the budget again?',
        options: [
          {
            id: 'ml-ac-3a',
            title: 'Track cost-per-student-session, set per-route token budgets, and pair quality evals with latency/cost budgets in CI',
            detail: 'Treat cost and latency as first-class engineering metrics alongside accuracy.',
            tradeoff: 'Small instrumentation effort that keeps unit economics healthy at scale.',
            consequence: 'Campus rollout scales 5x smoothly with predictable monthly bills.',
          },
          {
            id: 'ml-ac-3b',
            title: 'Check the cloud/API invoice manually at the end of every month',
            detail: 'Keep monitoring lightweight.',
            tradeoff: 'Zero setup, yet a runaway loop can burn a whole month’s budget in 48 hours.',
            consequence: 'A retry bug over finals weekend creates an unwelcome invoice surprise.',
          },
          {
            id: 'ml-ac-3c',
            title: 'Disable logging completely to save storage pennies',
            detail: 'Trim auxiliary overhead.',
            tradeoff: 'Saves minimal money while blinding you to quality regressions and latency spikes.',
            consequence: 'Debugging future user complaints becomes nearly impossible.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 7. BUSINESS ANALYST (5 SCENARIOS)
  // =========================================================================
  {
    id: 'ba-conflicting-stakeholders',
    careerId: 'business-analyst',
    careerTitle: 'Business Analyst',
    title: 'Understanding Conflicting Stakeholder Requirements',
    difficulty: 'Intermediate',
    skillArea: 'Stakeholder Facilitation & Trade-Offs',
    brief:
      'For a new campus internship-approval portal, Finance demands a 5-signature audit trail on every stipend, while Career Services wants instant 1-click approval so employers do not walk away.',
    problemStatement:
      'Uncover the underlying goals behind two opposing positions and design a risk-tiered requirement set both departments endorse.',
    source: 'library',
    stages: [
      {
        id: 'ba-cs-1',
        stageTitle: 'Stage 1 · Looking Beneath Surface Demands',
        situation:
          'Both directors are dug in. What discovery approach uncovers room for agreement?',
        options: [
          {
            id: 'ba-cs-1a',
            title: 'Interview each director separately to uncover their true underlying risk (audit compliance vs. employer speed) and check actual stipend size distribution',
            detail: 'Separate positions ("5 signatures") from underlying interests ("prevent unbudgeted grants over $5,000").',
            tradeoff: 'Takes two 30-minute conversations before writing specs, unlocking real compromise.',
            consequence: 'Data reveals 82% of stipends are pre-approved standard grants under $2,000, while Finance’s real audit fear is custom contracts over $5,000!',
          },
          {
            id: 'ba-cs-1b',
            title: 'Combine both requests literally: 1-click submission followed by 5 mandatory approval gates',
            detail: 'Include every stakeholder’s words in the spec.',
            tradeoff: 'Looks inclusive on paper, yet delivers slow approvals that still drive employers away.',
            consequence: 'Career Services rejects the spec immediately during sign-off.',
          },
          {
            id: 'ba-cs-1c',
            title: 'Escalate immediately to the university president to pick a winner',
            detail: 'Let top authority settle the stalemate.',
            tradeoff: 'Fast tie-breaker, yet undermines your value as a Business Analyst and leaves one department resentful.',
            consequence: 'The president asks you to come back with a balanced proposal instead.',
          },
        ],
      },
      {
        id: 'ba-cs-2',
        stageTitle: 'Stage 2 · Proposing a Tiered Workflow',
        situation:
          'Knowing 82% of stipends are standard pre-budgeted grants under $2,000, which workflow design resolves the clash?',
        options: [
          {
            id: 'ba-cs-2a',
            title: 'Auto-approve pre-budgeted stipends under $2,000 with full automated audit logs; route custom stipends >$2,000 through Finance’s multi-tier sign-off',
            detail: 'Apply risk-based routing so speed and compliance both win.',
            tradeoff: 'Requires defining clean budget rules in the spec, satisfying 100% of real compliance needs and 82% of speed needs.',
            consequence: 'Both Finance and Career Services sign off enthusiastically in a single joint review.',
          },
          {
            id: 'ba-cs-2b',
            title: 'Require 2 signatures on every stipend regardless of size',
            detail: 'Split the difference halfway between 1 and 5.',
            tradeoff: 'Sounds fair mathematically, yet still slows small routine grants while under-reviewing complex $15,000 contracts.',
            consequence: 'Neither side feels truly protected or fast.',
          },
          {
            id: 'ba-cs-2c',
            title: 'Let Career Services approve everything and review Finance audits once a year',
            detail: 'Maximize speed now, reconcile later.',
            tradeoff: 'Very fast approvals, yet violates university audit policy on large custom grants.',
            consequence: 'Internal audit flags the portal during year-end review.',
          },
        ],
      },
      {
        id: 'ba-cs-3',
        stageTitle: 'Stage 3 · Locking Clear Sign-Off',
        situation:
          'How do you document the agreed tiered rules so engineering builds the exact right logic?',
        options: [
          {
            id: 'ba-cs-3a',
            title: 'Write a 1-page decision matrix with explicit thresholds, edge cases (e.g., amended stipends), and formal sign-off from both directors',
            detail: 'Eliminate ambiguity before a single line of code is written.',
            tradeoff: 'Takes 45 minutes of crisp documentation, avoiding costly mid-build scope changes.',
            consequence: 'Engineering builds the exact workflow cleanly in one sprint with zero rework.',
          },
          {
            id: 'ba-cs-3b',
            title: 'Send a casual 3-line summary email after the meeting',
            detail: 'Keep bureaucracy minimal.',
            tradeoff: 'Quick, yet leaves edge cases like edited stipend amounts undefined.',
            consequence: 'During QA, Finance and Career Services argue over whether edited amounts re-trigger review.',
          },
          {
            id: 'ba-cs-3c',
            title: 'Ask engineers to figure out the approval thresholds directly with Finance',
            detail: 'Let technical builders clarify rules as they code.',
            tradeoff: 'Saves BA effort, yet pulls engineers into policy debates mid-sprint.',
            consequence: 'Sprint stalls while developers wait on policy decisions.',
          },
        ],
      },
    ],
  },
  {
    id: 'ba-process-bottleneck',
    careerId: 'business-analyst',
    careerTitle: 'Business Analyst',
    title: 'Investigating a Process Bottleneck',
    difficulty: 'Foundation',
    skillArea: 'Process Mapping & Operations Analysis',
    brief:
      'Student club event-funding requests currently take an average of 19 days to approve, causing missed vendor deadlines. Leadership assumes the accounting team is understaffed and plans to hire two new clerks.',
    problemStatement:
      'Map the actual end-to-end approval process and timestamp data to locate the true bottleneck before recommending headcount.',
    source: 'library',
    stages: [
      {
        id: 'ba-pb-1',
        stageTitle: 'Stage 1 · Mapping Reality vs. Assumptions',
        situation:
          'Before endorsing two new hires, how do you verify where the 19 days are actually spent?',
        options: [
          {
            id: 'ba-pb-1a',
            title: 'Trace 30 recent requests step-by-step from submission to payout, logging actual wait time vs. active work time at each handoff',
            detail: 'Measure true queue delays rather than guessing which desk is busy.',
            tradeoff: 'Takes one afternoon of sampling emails and forms, exposing the true constraint.',
            consequence: 'Accounting actually processes forms in 1.5 days—14 of the 19 days are spent bouncing incomplete PDF forms back and forth because required tax fields aren’t validated at intake!',
          },
          {
            id: 'ba-pb-1b',
            title: 'Survey student club treasurers asking why they think approvals are slow',
            detail: 'Gather customer sentiment quickly.',
            tradeoff: 'Captures frustration clearly, yet students cannot see which internal handoff caused the delay.',
            consequence: 'Students guess accounting is slow, reinforcing the wrong hiring assumption.',
          },
          {
            id: 'ba-pb-1c',
            title: 'Benchmark staffing ratios at neighboring universities',
            detail: 'Compare headcount against peers.',
            tradeoff: 'Useful context, yet ignores broken internal workflows.',
            consequence: 'Adding two clerks would still leave incomplete forms bouncing back and forth for two weeks.',
          },
        ],
      },
      {
        id: 'ba-pb-2',
        stageTitle: 'Stage 2 · Targeting the Real Constraint',
        situation:
          'You proved 68% of forms arrive missing required vendor W-9 or budget codes, causing 14 days of email ping-pong. Which intervention fixes the bottleneck best?',
        options: [
          {
            id: 'ba-pb-2a',
            title: 'Replace the static PDF with a guided online intake form with required field validation, clear examples, and automated routing—holding off on new hires',
            detail: 'Fix first-time-right quality at the source.',
            tradeoff: 'Small IT setup effort, cutting rework dramatically without recurring salary costs.',
            consequence: 'Incomplete submissions drop from 68% to 7%, and average approval time plunges from 19 days to 4 days!',
          },
          {
            id: 'ba-pb-2b',
            title: 'Hire two clerks anyway AND keep the static PDF',
            detail: 'Add human capacity to chase missing fields faster.',
            tradeoff: 'Trims wait time slightly to ~11 days, while costing $110,000/year permanently to fix preventable errors.',
            consequence: 'Budget tightens while staff still burn out chasing missing PDF boxes.',
          },
          {
            id: 'ba-pb-2c',
            title: 'Auto-reject any incomplete PDF immediately and make students restart from scratch',
            detail: 'Force students to be more careful.',
            tradeoff: 'Clears accounting’s inbox, yet frustrates first-time student treasurers who still don’t know what a budget code looks like.',
            consequence: 'Resubmission errors stay high and student satisfaction drops.',
          },
        ],
      },
      {
        id: 'ba-pb-3',
        stageTitle: 'Stage 3 · Measuring Sustained Improvement',
        situation:
          'The guided intake form launches next month. Which two operational metrics confirm the bottleneck truly stayed solved?',
        options: [
          {
            id: 'ba-pb-3a',
            title: 'Track median end-to-end cycle time AND first-pass acceptance rate (requests approved without rework)',
            detail: 'Measure both speed and intake quality together.',
            tradeoff: 'Simple, honest operational telemetry.',
            consequence: 'First-pass acceptance rises to 91% and clubs stop missing vendor deadlines.',
          },
          {
            id: 'ba-pb-3b',
            title: 'Track total number of forms submitted per month',
            detail: 'Measure volume.',
            tradeoff: 'Volume does not show whether approvals are fast or getting stuck.',
            consequence: 'A new bottleneck during homecoming month goes unnoticed.',
          },
          {
            id: 'ba-pb-3c',
            title: 'Declare victory on launch day without follow-up tracking',
            detail: 'Move immediately to the next department.',
            tradeoff: 'Saves follow-up time, yet leaves blind spots if a new form field confuses users.',
            consequence: 'One confusing dropdown silently re-introduces a 5-day delay.',
          },
        ],
      },
    ],
  },
  {
    id: 'ba-system-requirements',
    careerId: 'business-analyst',
    careerTitle: 'Business Analyst',
    title: 'Preparing Requirements for a New System',
    difficulty: 'Foundation',
    skillArea: 'Requirements Engineering & Acceptance Criteria',
    brief:
      'Your college is replacing a 15-year-old lab-equipment checkout binder with a web app. Lab technicians, professors, and students all describe the workflow differently.',
    problemStatement:
      'Write clear, testable functional and non-functional requirements that prevent expensive misunderstandings during development.',
    source: 'library',
    stages: [
      {
        id: 'ba-sr-1',
        stageTitle: 'Stage 1 · Capturing Real Edge Cases',
        situation:
          'Everyone agrees on the basic flow ("Student reserves microscope → Picks up → Returns"). What discovery tactic surfaces the hidden edge cases that usually derail builds?',
        options: [
          {
            id: 'ba-sr-1a',
            title: 'Shadow the lab desk for 2 hours during peak checkout and review the last 20 pages of the paper binder',
            detail: 'Observe exceptions firsthand: late returns, broken equipment, safety-certification checks, and group lab checkouts.',
            tradeoff: 'Takes 2 hours on-site, preventing major mid-build surprises.',
            consequence: 'You catch a mandatory safety-quiz prerequisite and damaged-item quarantine flow nobody mentioned in meetings!',
          },
          {
            id: 'ba-sr-1b',
            title: 'Write requirements purely from the department head’s 1-page email summary',
            detail: 'Start drafting specs immediately.',
            tradeoff: 'Fast draft, yet department heads rarely witness day-to-day desk exceptions.',
            consequence: 'The built app lacks safety-training verification and cannot launch until reworked.',
          },
          {
            id: 'ba-sr-1c',
            title: 'Ask students for a wish list of cool features like gamified lab badges',
            detail: 'Focus on engagement features.',
            tradeoff: 'Fun ideas, yet misses core operational safety and inventory accuracy.',
            consequence: 'Scope swells while basic broken-item tracking is missing.',
          },
        ],
      },
      {
        id: 'ba-sr-2',
        stageTitle: 'Stage 2 · Writing Unambiguous Acceptance Criteria',
        situation:
          'A draft requirement says: "The system should handle late returns smoothly and fast." How do you rewrite this so developers and QA know exactly what to build and test?',
        options: [
          {
            id: 'ba-sr-2a',
            title: 'Use concrete Given/When/Then criteria: exact grace window (15 min), automated reminder timing, late-flag behavior, and override permission for lab techs',
            detail: 'Turn vague adjectives into verifiable rules and permissions.',
            tradeoff: 'Takes careful thought to specify boundaries, saving hours of back-and-forth during engineering.',
            consequence: 'Developers and QA immediately align on exact behavior and pass acceptance testing on the first run.',
          },
          {
            id: 'ba-sr-2b',
            title: 'Leave it high-level so developers have creative freedom',
            detail: 'Avoid over-specifying.',
            tradeoff: 'Flexible, yet forces engineers to guess university fine policies on their own.',
            consequence: 'Engineering guesses a 24-hour grace window when labs needed 15 minutes for back-to-back classes.',
          },
          {
            id: 'ba-sr-2c',
            title: 'Dictate exact database column types and React component names in the business spec',
            detail: 'Be maximally detailed.',
            tradeoff: 'Oversteps into implementation details, restricting engineers from choosing cleaner technical solutions.',
            consequence: 'Engineering pushes back on rigid technical prescriptions while business rules remain unclear.',
          },
        ],
      },
      {
        id: 'ba-sr-3',
        stageTitle: 'Stage 3 · Managing Mid-Project Scope Creep',
        situation:
          'Halfway through development, a professor asks to add full chemical-inventory tracking to v1. How do you handle the request?',
        options: [
          {
            id: 'ba-sr-3a',
            title: 'Log it cleanly in the Phase 2 backlog, show its schedule impact on v1 equipment launch, and confirm priorities with the sponsor',
            detail: 'Protect v1 delivery transparently while respecting valuable future ideas.',
            tradeoff: 'Requires a diplomatic "not in v1" conversation backed by clear timeline impact.',
            consequence: 'Equipment checkout launches on time for fall labs, and chemical tracking enters Phase 2 cleanly.',
          },
          {
            id: 'ba-sr-3b',
            title: 'Quietly slip chemical tracking into the current sprint to please the professor',
            detail: 'Stay accommodating.',
            tradeoff: 'Pleases one professor today, yet blows up the fall deadline for all 12 labs.',
            consequence: 'Neither equipment checkout nor chemical tracking finishes before classes start.',
          },
          {
            id: 'ba-sr-3c',
            title: 'Refuse to record the request at all because requirements are frozen',
            detail: 'Enforce strict change freeze.',
            tradeoff: 'Protects schedule, yet feels rigid and loses a legitimate future safety need.',
            consequence: 'Faculty feel ignored and resist adopting the new tool.',
          },
        ],
      },
    ],
  },
  {
    id: 'ba-unclear-objectives',
    careerId: 'business-analyst',
    careerTitle: 'Business Analyst',
    title: 'Resolving Unclear Business Objectives',
    difficulty: 'Intermediate',
    skillArea: 'Problem Framing & Strategic Clarity',
    brief:
      'An executive sponsors an urgent initiative titled "Modernize Student Engagement with AI" with a $50,000 budget and zero stated target problem, user group, or success definition.',
    problemStatement:
      'Convert a vague buzzword mandate into a concrete, measurable business objective before budget is wasted building a solution in search of a problem.',
    source: 'library',
    stages: [
      {
        id: 'ba-uo-1',
        stageTitle: 'Stage 1 · Asking Sharpening Questions',
        situation:
          'In the kickoff meeting, everyone starts pitching random chatbot ideas. How do you steer the room back to clarity?',
        options: [
          {
            id: 'ba-uo-1a',
            title: 'Ask: "Which specific student outcome is hurting most right now—event attendance, advising wait times, or first-year retention—and what would success look like in 6 months?"',
            detail: 'Anchor technology choices strictly to an observable business pain point.',
            tradeoff: 'Slows down excited brainstorming for 15 minutes to prevent a $50k misfire.',
            consequence: 'The executive reveals the real pain: 40% of advising emails ask routine degree-audit questions, creating a 9-day wait for students in crisis!',
          },
          {
            id: 'ba-uo-1b',
            title: 'Start comparing AI vendor pricing sheets right away',
            detail: 'Move briskly toward procurement.',
            tradeoff: 'Looks proactive, yet evaluates tools without knowing what job they must perform.',
            consequence: 'Three demos later, the team still cannot agree on which vendor fits.',
          },
          {
            id: 'ba-uo-1c',
            title: 'Draft a broad charter promising to improve attendance, advising, and retention all at once',
            detail: 'Keep everyone’s priorities inside scope.',
            tradeoff: 'Sounds ambitious, yet spreads $50,000 so thin that none of the three metrics visibly improves.',
            consequence: 'Six months later, the project is viewed as unfocused and inconclusive.',
          },
        ],
      },
      {
        id: 'ba-uo-2',
        stageTitle: 'Stage 2 · Defining Measurable Outcomes',
        situation:
          'Now that the real problem is clear (9-day advising backlog caused by routine degree questions), how do you frame the objective?',
        options: [
          {
            id: 'ba-uo-2a',
            title: 'Define a clear target: cut advising median wait time from 9 days to under 3 days by answering routine questions accurately via self-service + verified escalation',
            detail: 'Pair a measurable target with an accuracy/escalation guardrail.',
            tradeoff: 'Holds the initiative accountable to real student outcomes rather than "launching an AI widget."',
            consequence: 'Advisors immediately support the project because it frees them for high-empathy student conversations.',
          },
          {
            id: 'ba-uo-2b',
            title: 'Define success as "Launch an AI chatbot on the homepage by November 1"',
            detail: 'Measure delivery milestone completion.',
            tradeoff: 'Easy to check off, yet says nothing about whether answers are accurate or wait times actually dropped.',
            consequence: 'The bot launches on time, gives two wrong graduation-credit answers, and increases advisor emails instead.',
          },
          {
            id: 'ba-uo-2c',
            title: 'Define success as "Replace 80% of human advising appointments"',
            detail: 'Maximize automation percentage.',
            tradeoff: 'Aggressive cost lens, yet pushes stressed students away from human mentors when they need them most.',
            consequence: 'Advisors and student government strongly oppose the initiative.',
          },
        ],
      },
      {
        id: 'ba-uo-3',
        stageTitle: 'Stage 3 · Scoping a Low-Risk First Pilot',
        situation:
          'Before spending the full $50,000, what rollout structure tests the objective safely?',
        options: [
          {
            id: 'ba-uo-3a',
            title: 'Run a 6-week pilot on the top 15 routine FAQ topics for one department with advisor-verified answers before scaling',
            detail: 'Prove accuracy and wait-time drop on a bounded slice first.',
            tradeoff: 'Narrower initial coverage, dramatically de-risking accuracy and trust.',
            consequence: 'Wait times drop from 9 days to 2.8 days with 98% verified answer accuracy, unlocking confident full rollout.',
          },
          {
            id: 'ba-uo-3b',
            title: 'Spend the full $50,000 upfront on a campus-wide launch across all 40 majors',
            detail: 'Maximize immediate impact.',
            tradeoff: 'High visibility, yet complex major-specific exception rules cause widespread early errors.',
            consequence: 'Support scrambles patching policy exceptions across dozens of departments simultaneously.',
          },
          {
            id: 'ba-uo-3c',
            title: 'Study the problem for another full year before testing anything with students',
            detail: 'Seek 100% certainty first.',
            tradeoff: 'Low immediate risk, yet students endure 9-day advising queues for two more semesters.',
            consequence: 'Executive sponsorship cools and budget gets reallocated elsewhere.',
          },
        ],
      },
    ],
  },
  {
    id: 'ba-evaluating-improvement',
    careerId: 'business-analyst',
    careerTitle: 'Business Analyst',
    title: 'Evaluating a Proposed Business Improvement',
    difficulty: 'Advanced',
    skillArea: 'Business Case & Cost-Benefit Analysis',
    brief:
      'Operations proposes buying a $60,000/year automated scheduling software license, claiming it will "save 30 hours a week" across 6 coordinators. Leadership asks for your independent business-case review.',
    problemStatement:
      'Test assumptions rigorously, uncover hidden implementation costs, and compare alternatives fairly before committing a 3-year contract.',
    source: 'library',
    stages: [
      {
        id: 'ba-ei-1',
        stageTitle: 'Stage 1 · Stress-Testing the Claims',
        situation:
          'The vendor brochure promises 30 hours/week saved. What do you verify before putting that number into a ROI spreadsheet?',
        options: [
          {
            id: 'ba-ei-1a',
            title: 'Check actual coordinator time logs, hidden migration/training costs, and whether our existing calendar system already covers 70% of those tasks',
            detail: 'Validate baseline time, total cost of ownership (TCO), and build/configure/buy alternatives.',
            tradeoff: 'Takes 2 days of grounded verification, preventing rosy vendor math.',
            consequence: 'Coordinators spend 18 hours/week (not 30) on scheduling—and 12 of those hours can be automated using templates already included in your current software!',
          },
          {
            id: 'ba-ei-1b',
            title: 'Multiply 30 hours × $40/hour × 52 weeks ($62,400) and approve because it beats $60,000',
            detail: 'Take vendor estimates at face value for a fast green light.',
            tradeoff: 'Fast turnaround, yet ignores $25,000 onboarding fees and leaves virtually zero safety margin.',
            consequence: 'First-year real costs hit $85,000 with half the promised time savings.',
          },
          {
            id: 'ba-ei-1c',
            title: 'Reject the purchase immediately because $60,000 sounds expensive',
            detail: 'Protect budget defensively.',
            tradeoff: 'Saves money today, yet dismisses genuine coordinator burnout without offering an alternative.',
            consequence: 'Operations feels unheard and two coordinators burn out during registration rush.',
          },
        ],
      },
      {
        id: 'ba-ei-2',
        stageTitle: 'Stage 2 · Comparing Realistic Options',
        situation:
          'You now have clean 3-year numbers for three paths. Which recommendation gives leadership the clearest decision?',
        options: [
          {
            id: 'ba-ei-2a',
            title: 'Present a 3-option comparison: (1) Optimize existing tool ($8k setup, saves 12 hrs/wk), (2) Buy new vendor ($205k / 3 yrs, saves 16 hrs/wk), (3) Status quo—recommending Option 1 first',
            detail: 'Show transparent 3-year TCO, payback period, and adoption risk side by side.',
            tradeoff: 'Saves $197,000 over 3 years while capturing 75% of the benefit within 4 weeks.',
            consequence: 'Leadership approves Option 1 immediately and praises the disciplined financial analysis.',
          },
          {
            id: 'ba-ei-2b',
            title: 'Recommend buying the $60k/year tool anyway because it saves 4 extra hours per week',
            detail: 'Prioritize maximum possible feature set.',
            tradeoff: 'Paying ~$50,000/year for 4 marginal hours per week yields negative financial return.',
            consequence: 'Finance flags the weak payback period and rejects the proposal.',
          },
          {
            id: 'ba-ei-2c',
            title: 'Recommend status quo (do nothing) to spend $0',
            detail: 'Avoid all change costs.',
            tradeoff: 'Zero upfront cost, yet leaves 18 hours/week of avoidable manual coordinator grind.',
            consequence: 'Scheduling errors continue causing student frustration.',
          },
        ],
      },
      {
        id: 'ba-ei-3',
        stageTitle: 'Stage 3 · Planning Change Adoption',
        situation:
          'Option 1 (configuring templates in the existing system) is approved. Even great tools fail if staff ignore them. What do you include in the rollout plan?',
        options: [
          {
            id: 'ba-ei-3a',
            title: 'Co-design templates with 2 coordinators, run a 45-minute hands-on training, and review actual time saved after 30 days',
            detail: 'Pair technical setup with human change management and post-implementation audit.',
            tradeoff: 'Small training investment that ensures adoption actually sticks.',
            consequence: 'All 6 coordinators adopt the templates smoothly, saving 13 hours/week verified at day 30.',
          },
          {
            id: 'ba-ei-3b',
            title: 'Email a link to the new templates and mark the business case closed',
            detail: 'Assume staff will switch naturally.',
            tradeoff: 'Low effort, yet busy staff default to familiar old habits.',
            consequence: 'Only 1 of 6 coordinators uses the templates a month later.',
          },
          {
            id: 'ba-ei-3c',
            title: 'Mandate immediate switchover during the busiest week of the semester',
            detail: 'Force rapid adoption.',
            tradeoff: 'Immediate cutover, yet creates chaos under peak workload.',
            consequence: 'Errors spike during peak week and staff abandon the templates.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 8. CLOUD ENGINEER (5 SCENARIOS)
  // =========================================================================
  {
    id: 'cloud-service-outage',
    careerId: 'cloud-engineer',
    careerTitle: 'Cloud Engineer',
    title: 'Investigating a Cloud-Service Outage',
    difficulty: 'Intermediate',
    skillArea: 'Incident Response & Cloud Reliability',
    brief:
      'At 10:05 AM, health checks turn red across your production student API hosted in `us-central1`. Users see 502 Bad Gateway errors while the cloud status page reports partial load-balancer degradation in one zone.',
    problemStatement:
      'Restore live service rapidly, communicate transparently, and harden the architecture so a single zone glitch cannot cause total downtime.',
    source: 'library',
    stages: [
      {
        id: 'cloud-so-1',
        stageTitle: 'Stage 1 · Isolating App Bug vs. Cloud Outage',
        situation:
          'Error rates just jumped to 100%. What checks in the first 3 minutes confirm whether this is your app crashing or a cloud zone event?',
        options: [
          {
            id: 'cloud-so-1a',
            title: 'Check load-balancer target health per availability zone, recent deploy timestamps, and direct container logs simultaneously',
            detail: 'Verify whether containers are healthy while zone-A routing failed.',
            tradeoff: 'Methodical 3-minute check prevents wasting time debugging healthy application code.',
            consequence: 'You confirm containers are healthy—100% of instances were accidentally deployed in `us-central1-a` alone, which is experiencing the outage!',
          },
          {
            id: 'cloud-so-1b',
            title: 'Immediately trigger a full rebuild and redeploy of the application codebase',
            detail: 'Try pushing fresh containers.',
            tradeoff: 'Wastes 12 minutes redeploying into the exact same degraded availability zone.',
            consequence: 'New containers still fail health checks in the impaired zone while users remain offline.',
          },
          {
            id: 'cloud-so-1c',
            title: 'Wait passively for the cloud provider to resolve the zone degradation',
            detail: 'Avoid making infrastructure changes during an upstream issue.',
            tradeoff: 'Zero operational risk, yet leaves students offline for an unpredictable 2+ hours.',
            consequence: 'Outage stretches 95 minutes while competitors running multi-zone stay 100% online.',
          },
        ],
      },
      {
        id: 'cloud-so-2',
        stageTitle: 'Stage 2 · Restoring Service Under Pressure',
        situation:
          'You confirmed `us-central1-b` and `us-central1-c` are healthy, and your managed database has a healthy replica. How do you restore traffic?',
        options: [
          {
            id: 'cloud-so-2a',
            title: 'Update the instance group via IaC/console to spin up instances in healthy zones `b` & `c`, verify health checks, and post a clear status update',
            detail: 'Fail over cleanly to healthy zones while keeping users informed.',
            tradeoff: 'Takes ~7 minutes for instances to warm up, restoring full service safely.',
            consequence: 'Traffic shifts smoothly to healthy zones in 8 minutes; 502 errors drop to 0%.',
          },
          {
            id: 'cloud-so-2b',
            title: 'Spin up an unconfigured single VM manually with open firewall ports just to get something responding',
            detail: 'Hack a fast manual bypass.',
            tradeoff: 'Slightly faster, yet introduces severe security exposure and configuration drift.',
            consequence: 'Missing TLS and misconfigured env vars create security and data issues.',
          },
          {
            id: 'cloud-so-2c',
            title: 'Migrate the entire production stack to a brand-new cloud provider right now',
            detail: 'Leave the provider permanently mid-outage.',
            tradeoff: 'Unrealistic mid-incident; multi-cloud migration takes weeks, not minutes.',
            consequence: 'Effort stalls completely while the outage drags on.',
          },
        ],
      },
      {
        id: 'cloud-so-3',
        stageTitle: 'Stage 3 · Preventing Single-Zone Fragility',
        situation:
          'Service is back. How do you ensure a single-zone event never causes a full outage again?',
        options: [
          {
            id: 'cloud-so-3a',
            title: 'Configure regional multi-zone autoscaling in Terraform (minimum 2 zones) and run a scheduled failover game day',
            detail: 'Encode resilience in Infrastructure as Code and verify failover actually works.',
            tradeoff: 'Adds modest redundancy cost while eliminating single-zone downtime.',
            consequence: 'Six months later, another zone hiccup occurs and students never even notice.',
          },
          {
            id: 'cloud-so-3b',
            title: 'Leave everything in one zone and just bookmark the console failover page',
            detail: 'Minimize monthly compute bill.',
            tradeoff: 'Saves a small amount monthly, while keeping manual downtime risk every time a zone blinks.',
            consequence: 'A 3 AM zone event wakes the on-call engineer for another manual recovery.',
          },
          {
            id: 'cloud-so-3c',
            title: 'Over-provision 10x excess servers inside the same single zone',
            detail: 'Add lots of extra servers.',
            tradeoff: 'Expensive—and 100 servers inside one failing zone still go down together.',
            consequence: 'Cloud bill jumps sharply without improving zone-failure resilience.',
          },
        ],
      },
    ],
  },
  {
    id: 'cloud-unexpected-costs',
    careerId: 'cloud-engineer',
    careerTitle: 'Cloud Engineer',
    title: 'Managing Unexpected Infrastructure Costs',
    difficulty: 'Foundation',
    skillArea: 'Cloud FinOps & Cost Optimization',
    brief:
      'Your startup’s monthly cloud bill normally runs $1,200, but mid-month billing already shows $4,100—projected to cross $8,000 before month-end.',
    problemStatement:
      'Trace the exact cost driver rapidly, stop runaway spending without breaking live users, and establish automated cost guardrails.',
    source: 'library',
    stages: [
      {
        id: 'cloud-uc-1',
        stageTitle: 'Stage 1 · Pinpointing the Cost Explosion',
        situation:
          'Finance is alarmed. How do you find what caused the 3.5x jump in under 15 minutes?',
        options: [
          {
            id: 'cloud-uc-1a',
            title: 'Break down billing export by Service, SKU, Project, and Day-over-Day delta',
            detail: 'Isolate the exact day and resource SKU that spiked.',
            tradeoff: 'Structured FinOps workflow pinpointing the leak immediately.',
            consequence: 'You spot two culprits starting 6 days ago: cross-region NAT egress from a misconfigured image proxy ($180/day) and 4 forgotten GPU dev VMs left running 24/7 ($95/day)!',
          },
          {
            id: 'cloud-uc-1b',
            title: 'Downgrade the main production database CPU immediately to save money',
            detail: 'Trim the biggest familiar line item.',
            tradeoff: 'Cuts a small fraction of the bill while slowing production queries and missing the real runaway leak.',
            consequence: 'Site slows down while the $275/day leak keeps burning.',
          },
          {
            id: 'cloud-uc-1c',
            title: 'Wait for the final end-of-month PDF invoice for full accuracy',
            detail: 'Avoid reacting to mid-month estimates.',
            tradeoff: 'Lets $4,000+ of avoidable spend burn before taking action.',
            consequence: 'Month-end bill crosses $8,300, straining startup runway.',
          },
        ],
      },
      {
        id: 'cloud-uc-2',
        stageTitle: 'Stage 2 · Stopping the Bleed Safely',
        situation:
          'You found the cross-region image egress loop and the 4 idle GPU dev VMs. How do you stop both cleanly?',
        options: [
          {
            id: 'cloud-uc-2a',
            title: 'Confirm with the ML team before stopping idle GPU VMs (preserving disks), and place a CDN/same-region storage route in front of images',
            detail: 'Cut waste immediately without deleting active student experiments or breaking image loads.',
            tradeoff: 'Takes 20 minutes of respectful coordination, slashing daily spend by 72% immediately.',
            consequence: 'Daily burn drops from $340/day back to $52/day with zero lost work and faster image loads!',
          },
          {
            id: 'cloud-uc-2b',
            title: 'Terminate all dev/staging VMs and their attached disks right now without warning',
            detail: 'Stop every non-production dollar instantly.',
            tradeoff: 'Fast cost drop, yet destroys an engineer’s unsaved 2-day evaluation run.',
            consequence: 'Team trust takes a hit and the engineer loses two days of work.',
          },
          {
            id: 'cloud-uc-2c',
            title: 'Leave everything running and ask the cloud vendor for startup credits',
            detail: 'Offset the bill with promotional credits.',
            tradeoff: 'Masks symptoms temporarily while broken architecture burns through credits rapidly.',
            consequence: 'Credits evaporate in two months and the underlying leak remains.',
          },
        ],
      },
      {
        id: 'cloud-uc-3',
        stageTitle: 'Stage 3 · Preventing Future Bill Shock',
        situation:
          'Daily spend is healthy again. What FinOps guardrails prevent silent runaway bills going forward?',
        options: [
          {
            id: 'cloud-uc-3a',
            title: 'Configure automated budget anomaly alerts (50%/80%/100%), auto-shutdown schedules on dev GPU VMs, and mandatory resource owner tags',
            detail: 'Catch anomalies within hours and eliminate idle dev waste automatically.',
            tradeoff: 'Light automation setup saving thousands over the year.',
            consequence: 'Next time a staging job loops, Slack alerts fire within 4 hours at $18 instead of $3,000.',
          },
          {
            id: 'cloud-uc-3b',
            title: 'Revoke cloud access for all developers except yourself',
            detail: 'Centralize every single change.',
            tradeoff: 'Tight control, yet turns you into a severe deployment bottleneck.',
            consequence: 'Engineering velocity grinds to a halt waiting on simple staging tweaks.',
          },
          {
            id: 'cloud-uc-3c',
            title: 'Remind everyone in Slack to turn off their VMs on Fridays',
            detail: 'Rely on good habits.',
            tradeoff: 'Zero automation cost, yet people inevitably forget during crunch weeks.',
            consequence: 'Idle dev VMs creep back onto the invoice next month.',
          },
        ],
      },
    ],
  },
  {
    id: 'cloud-planning-deployment',
    careerId: 'cloud-engineer',
    careerTitle: 'Cloud Engineer',
    title: 'Planning a Zero-Downtime Deployment',
    difficulty: 'Intermediate',
    skillArea: 'CI/CD & Safe Rollouts',
    brief:
      'Your team is shipping a major backend version that adds new database columns and changes an API response format while 5,000 students are actively using the app during exam week.',
    problemStatement:
      'Plan a safe, reversible deployment sequence that avoids downtime and handles backward-incompatible schema shifts cleanly.',
    source: 'library',
    stages: [
      {
        id: 'cloud-pd-1',
        stageTitle: 'Stage 1 · Sequencing Database & Code Changes',
        situation:
          'If you rename a database column and deploy new app containers simultaneously, old containers still serving traffic for 60 seconds will crash! How do you sequence the rollout?',
        options: [
          {
            id: 'cloud-pd-1a',
            title: 'Use Expand-and-Contract: add new columns first (compatible with old + new code), deploy new app, backfill, then remove old columns in a later cleanup deploy',
            detail: 'Decouple schema compatibility from code deployment so rollback stays safe at every step.',
            tradeoff: 'Requires two small deploys instead of one big bang, guaranteeing zero downtime and clean rollbacks.',
            consequence: 'Old and new instances coexist smoothly during rollout with zero 500 errors.',
          },
          {
            id: 'cloud-pd-1b',
            title: 'Run the destructive rename migration and code deploy together at 3 AM and hope few students are awake',
            detail: 'Simpler single-step migration.',
            tradeoff: 'Night-owl students in different time zones still hit hard errors, and rolling back fails if columns changed.',
            consequence: 'International students studying at 3 AM hit broken exam pages for 15 minutes.',
          },
          {
            id: 'cloud-pd-1c',
            title: 'Take the entire platform offline for a 2-hour maintenance window during exam week',
            detail: 'Avoid concurrency complexity entirely.',
            tradeoff: 'Safe migration, yet causes serious disruption during the busiest academic week.',
            consequence: 'Students and faculty express strong frustration over exam-week downtime.',
          },
        ],
      },
      {
        id: 'cloud-pd-2',
        stageTitle: 'Stage 2 · Choosing the Traffic Rollout Strategy',
        situation:
          'Your expand migration is live and verified in staging. How do you shift production traffic to the new release?',
        options: [
          {
            id: 'cloud-pd-2a',
            title: 'Run a canary rollout (5% → 25% → 100%) watching error rate, p95 latency, and memory before each step',
            detail: 'Limit blast radius if an unforeseen production edge case appears.',
            tradeoff: 'Takes 25 minutes instead of 2 minutes, catching bugs on 5% instead of 100% of users.',
            consequence: 'At 5% traffic, you spot a subtle memory leak in a new PDF library, roll back in 30 seconds, and spare 95% of students!',
          },
          {
            id: 'cloud-pd-2b',
            title: 'Switch 100% of traffic instantaneously to the new release',
            detail: 'Fastest cutover.',
            tradeoff: 'Simple, yet exposes every active student simultaneously to any hidden bug.',
            consequence: 'The hidden memory leak crashes all production instances within 12 minutes.',
          },
          {
            id: 'cloud-pd-2c',
            title: 'SSH into production servers one by one and run `git pull` manually',
            detail: 'Skip CI/CD pipeline setup.',
            tradeoff: 'Error-prone, unrepeatable, and creates mismatched server states.',
            consequence: 'Two servers run mismatched builds, producing baffling intermittent bugs.',
          },
        ],
      },
      {
        id: 'cloud-pd-3',
        stageTitle: 'Stage 3 · Automating Repeatable Safety',
        situation:
          'After fixing the PDF memory leak, the canary hits 100% cleanly. How do you bake this discipline into every future deploy?',
        options: [
          {
            id: 'cloud-pd-3a',
            title: 'Automate canary health-check gates and one-command rollback directly in the CI/CD pipeline',
            detail: 'Make safe progressive delivery automatic rather than heroics.',
            tradeoff: 'Modest pipeline setup yielding calm, boring, reliable releases every week.',
            consequence: 'Release anxiety vanishes and deployment frequency doubles safely.',
          },
          {
            id: 'cloud-pd-3b',
            title: 'Keep deployments manual so a senior engineer must watch every release live',
            detail: 'Rely on human vigilance.',
            tradeoff: 'Thorough when rested, yet slows releases and creates single-point-of-failure fatigue.',
            consequence: 'Releases bunch up into bigger, riskier bi-weekly batches.',
          },
          {
            id: 'cloud-pd-3c',
            title: 'Skip staging tests since canary catches production issues anyway',
            detail: 'Speed up CI.',
            tradeoff: 'Pushes obvious broken builds onto 5% of real users unnecessarily.',
            consequence: 'Early canary users begin encountering avoidable broken pages.',
          },
        ],
      },
    ],
  },
  {
    id: 'cloud-storage-capacity',
    careerId: 'cloud-engineer',
    careerTitle: 'Cloud Engineer',
    title: 'Handling a Storage-Capacity Issue',
    difficulty: 'Foundation',
    skillArea: 'Storage Scaling & Lifecycle Hygiene',
    brief:
      'Monitoring alerts that your primary database volume hit 89% disk utilization and is growing 3% per day. If it hits 100%, writes halt and the app crashes.',
    problemStatement:
      'Prevent an imminent disk-full outage, identify what is consuming storage so rapidly, and build sustainable storage lifecycle policies.',
    source: 'library',
    stages: [
      {
        id: 'cloud-sc-1',
        stageTitle: 'Stage 1 · Buying Headroom & Finding the Bloat',
        situation:
          'At 3% daily growth, disk fills in ~3 days. What immediate pair of actions keeps production safe while finding the root cause?',
        options: [
          {
            id: 'cloud-sc-1a',
            title: 'Enable/expand disk headroom safely right away AND inspect largest tables, WAL logs, and unrotated audit logs to see what is growing 3%/day',
            detail: 'Remove immediate crash danger while diagnosing abnormal growth.',
            tradeoff: 'Small temporary storage cost increase buys calm time to fix the actual bloat.',
            consequence: 'Disk drops safely to 55% utilization—and table profiling reveals an unpruned debug-event table storing 140GB of raw request payloads!',
          },
          {
            id: 'cloud-sc-1b',
            title: 'Keep doubling disk size forever whenever utilization passes 85%',
            detail: 'Let cloud autoscaling handle everything.',
            tradeoff: 'Prevents crashes, yet skyrockets database bills and slows backups/failover times due to bloated tables.',
            consequence: 'Backup duration triples and storage bills climb relentlessly every month.',
          },
          {
            id: 'cloud-sc-1c',
            title: 'Run `DELETE FROM debug_events` directly on production during peak afternoon hours',
            detail: 'Reclaim disk space immediately.',
            tradeoff: 'A giant unbatched DELETE locks tables, spikes replication lag, and often does not free OS disk space without careful vacuuming/truncation.',
            consequence: 'Production queries stall for 8 minutes under heavy table locks.',
          },
        ],
      },
      {
        id: 'cloud-sc-2',
        stageTitle: 'Stage 2 · Cleaning Up Safely',
        situation:
          'You confirmed 140GB is raw debug payloads older than 14 days that nobody queries interactively. How do you handle that data cleanly?',
        options: [
          {
            id: 'cloud-sc-2a',
            title: 'Archive older debug events to cheap object storage (cold bucket) and partition/drop expired partitions cleanly off-peak',
            detail: 'Preserve compliance/forensic history at 1/10th the cost while keeping the hot database lean.',
            tradeoff: 'Requires setting up partitioning + object-storage export, delivering lasting speed and savings.',
            consequence: 'Database shrinks cleanly by 65%, query cache hit rate jumps, and archive costs pennies per month.',
          },
          {
            id: 'cloud-sc-2b',
            title: 'Drop the entire debug table permanently with zero archive',
            detail: 'Maximum simplicity and immediate space recovery.',
            tradeoff: 'Fast cleanup, yet loses recent troubleshooting history if an active bug investigation needs last week’s logs.',
            consequence: 'Security asks for last Tuesday’s request trail and discovers it was wiped.',
          },
          {
            id: 'cloud-sc-2c',
            title: 'Keep all 140GB inside the hot transactional database just in case',
            detail: 'Avoid data-lifecycle complexity.',
            tradeoff: 'Everything stays queryable via SQL, at steep ongoing memory, IOPS, and backup cost.',
            consequence: 'Database upgrade costs balloon unnecessarily.',
          },
        ],
      },
      {
        id: 'cloud-sc-3',
        stageTitle: 'Stage 3 · Automating Storage Governance',
        situation:
          'Disk utilization is healthy at 28%. What policies prevent another surprise disk-full alert?',
        options: [
          {
            id: 'cloud-sc-3a',
            title: 'Set 70% warning + 80% critical alerts, automated object-storage lifecycle rules (archive after 30 days, delete after 365), and stop storing binary files inside SQL rows',
            detail: 'Combine proactive alerting with clean architectural boundaries.',
            tradeoff: 'Clear separation of hot transactional data vs. cold logs/files.',
            consequence: 'Storage growth stabilizes predictably even as student count triples.',
          },
          {
            id: 'cloud-sc-3b',
            title: 'Set a calendar reminder to check disk size manually every quarter',
            detail: 'Keep monitoring light.',
            tradeoff: 'Misses fast multi-day spikes caused by runaway logging bugs.',
            consequence: 'A verbose logging toggle fills disk over a weekend before the quarterly check.',
          },
          {
            id: 'cloud-sc-3c',
            title: 'Disable all application logging permanently',
            detail: 'Guarantee zero log growth.',
            tradeoff: 'Saves disk space, yet blinds the team during outages and security incidents.',
            consequence: 'Debugging the very next bug takes 5x longer without logs.',
          },
        ],
      },
    ],
  },
  {
    id: 'cloud-application-availability',
    careerId: 'cloud-engineer',
    careerTitle: 'Cloud Engineer',
    title: 'Improving Application Availability',
    difficulty: 'Advanced',
    skillArea: 'High Availability & Resilience Architecture',
    brief:
      'Your scholarship portal experienced three brief outages last semester (98.7% uptime), and the university requires 99.9% availability (under 43 minutes downtime/month) before expanding campus-wide.',
    problemStatement:
      'Identify the true single points of failure behind past outages and invest engineering budget in the highest-leverage reliability upgrades.',
    source: 'library',
    stages: [
      {
        id: 'cloud-aa-1',
        stageTitle: 'Stage 1 · Diagnosing Single Points of Failure',
        situation:
          'Before buying expensive multi-region clusters, how do you analyze why uptime was 98.7%?',
        options: [
          {
            id: 'cloud-aa-1a',
            title: 'Review the last 3 outage timelines and map every single point of failure (single DB instance, synchronous third-party email calls, missing timeouts)',
            detail: 'Fix the actual causes of past downtime first rather than guessing.',
            tradeoff: 'Grounds reliability work in empirical failure modes.',
            consequence: 'Two of the three outages were caused by a slow third-party email API hanging request threads—not cloud hardware at all!',
          },
          {
            id: 'cloud-aa-1b',
            title: 'Propose an active-active global multi-region architecture across 3 continents immediately',
            detail: 'Aim for maximum theoretical cloud uptime.',
            tradeoff: 'Enormous cost and database-sync complexity—and still goes down if a synchronous email API hangs every region!',
            consequence: 'Months of complex infra work fail to fix the thread-exhaustion outage mode.',
          },
          {
            id: 'cloud-aa-1c',
            title: 'Add a nicer maintenance status page',
            detail: 'Improve communication during downtime.',
            tradeoff: 'Helpful for transparency, yet does nothing to raise actual availability from 98.7% to 99.9%.',
            consequence: 'Users get prettier outage notices while uptime stays below contract requirements.',
          },
        ],
      },
      {
        id: 'cloud-aa-2',
        stageTitle: 'Stage 2 · Applying High-Leverage Resilience Patterns',
        situation:
          'You discovered synchronous email calls caused thread exhaustion and a single-zone DB restart caused a 14-minute blip. Which architectural package delivers 99.9% most pragmatically?',
        options: [
          {
            id: 'cloud-aa-2a',
            title: 'Move emails onto an asynchronous job queue with strict timeouts/retries, enable multi-zone HA database failover, and configure automated health-checked autoscaling',
            detail: 'Eliminate both cascading dependency hangs and single-node DB downtime cleanly.',
            tradeoff: 'Balanced investment with high reliability ROI and manageable operational complexity.',
            consequence: 'When the email vendor slows down next month, student submissions still succeed in 110ms while emails retry gracefully in the background!',
          },
          {
            id: 'cloud-aa-2b',
            title: 'Remove email confirmations completely so there is no external dependency',
            detail: 'Eliminate the vendor entirely.',
            tradeoff: 'Simpler backend, yet students lose proof of scholarship submission.',
            consequence: 'Support inbox floods with students asking if their application went through.',
          },
          {
            id: 'cloud-aa-2c',
            title: 'Increase HTTP timeouts from 10 seconds to 120 seconds so slow email calls eventually finish',
            detail: 'Give external APIs more patience.',
            tradeoff: 'Makes thread exhaustion far WORSE—locking up all server workers during slowdowns.',
            consequence: 'The next email hiccup takes the entire web server down even faster.',
          },
        ],
      },
      {
        id: 'cloud-aa-3',
        stageTitle: 'Stage 3 · Verifying Reliability Continuously',
        situation:
          'Your upgrades are live. How do you prove to the university that 99.9% availability is real and sustainable?',
        options: [
          {
            id: 'cloud-aa-3a',
            title: 'Define clear SLIs/SLOs (availability + p95 latency), run external synthetic uptime checks, and practice quarterly controlled failover drills',
            detail: 'Measure user-facing reality and test recovery before real emergencies.',
            tradeoff: 'Disciplined SRE rhythm that builds genuine institutional confidence.',
            consequence: 'Uptime holds at 99.96% across the entire next semester and the university signs a multi-year expansion.',
          },
          {
            id: 'cloud-aa-3b',
            title: 'Measure uptime only by checking whether the cloud VM stayed powered on',
            detail: 'Use basic infrastructure metrics.',
            tradeoff: 'A powered-on VM returning HTTP 500 errors still looks "100% up" on host metrics.',
            consequence: 'Users experience broken pages while internal host dashboards report green.',
          },
          {
            id: 'cloud-aa-3c',
            title: 'Never test failover in staging because testing feels risky',
            detail: 'Leave working systems untouched.',
            tradeoff: 'Avoids planned drills, leaving untested failover configs to fail during a real crisis.',
            consequence: 'A typo in the failover connection string is discovered only during a real outage.',
          },
        ],
      },
    ],
  },
];

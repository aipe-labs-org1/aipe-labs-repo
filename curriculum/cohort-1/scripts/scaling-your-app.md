# Scaling your App recording scripts

Use a disposable demo app and synthetic data. Record each screen action live. Pause for the learner to repeat it. Caption speech and describe the result aloud. Each clip is an alternative to reading.

## day-01 — Measure one journey

**Opening** “A baseline gives a later change something fair to beat. A local measurement describes your device, not production capacity. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Choose one visible action and define its start and finish. If only a starter exists, time first usable render. For an AI feature fix the input and time the model call separately.”

**Screen 2 · Demonstrate on the app.** “Run it three times with the same fixture and browser. Sort the timings and take the middle value.”

**Screen 3 · Show the result and fill the baseline worksheet.** “Record the environment and one possible source of variation. Repeat on Day 11.”

**Close** “Here’s what counts as evidence. Three comparable runs and a reproducible boundary. Mixing cold and warm starts distorts the comparison. Label the first run separately if necessary. Add the result to today’s shared update.”

## day-02 — Follow the data

**Opening** “A field can leave the app through logs or analytics even when you never save it in a database. Collect only what the journey needs. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Use fictional input to trace one action from screen to service and storage. Include third parties.”

**Screen 2 · Demonstrate on the app.** “Mark the purpose, reader and deletion point for each field. For a static page trace the hosting request. For an AI feature list the model provider as a destination.”

**Screen 3 · Show the result and fill the data inventory.** “Remove one unnecessary field from the plan or justify every retained field. Link a follow-up issue for any unknown.”

**Close** “Here’s what counts as evidence. Every destination has a purpose and a responsible owner. If a provider setting is unclear, mark it unknown and assign verification before real data enters. Add the result to today’s shared update.”

## day-03 — Set agent boundaries

**Opening** “A coding assistant inherits the permissions of its tools. Small changes are easier to inspect and reverse. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Open your repository instructions. Identify one permitted task and protected areas such as live configuration and user records.”

**Screen 2 · Demonstrate on the app.** “Add instructions for allowed paths, local checks and actions requiring approval. Require a plan before edits.”

**Screen 3 · Show the result and fill the agent review card.** “Ask for a read-only plan for your first issue. Compare proposed files and commands against those boundaries.”

**Close** “Here’s what counts as evidence. The plan stays within scope and names a verification command. If the plan needs production access, replace the dependency with a fixture and rerun the review. Add the result to today’s shared update.”

## day-04 — Prove the core behaviour

**Opening** “A useful test observes the outcome your user cares about. A successful HTTP response alone can hide a missing result. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Write a concrete starting state, action and expected outcome for the main journey.”

**Screen 2 · Demonstrate on the app.** “Add one automated test using the existing runner and synthetic data. Assert the visible result or persisted state. For a model-backed step stub the reply and assert its structure. For a signed-in app use a seeded test user.”

**Screen 3 · Show the result and fill the behaviour test record.** “Temporarily change only the expected value locally. Confirm failure, restore it and show a passing run.”

**Close** “Here’s what counts as evidence. A committed test fails on the wrong result and passes on the correct one. If the test is intermittent, replace live network data and arbitrary sleeps with deterministic fixtures. Add the result to today’s shared update.”

## day-05 — Check access and secrets

**Opening** “Hiding a button changes the interface. Access decisions belong where the resource is served. Public client bundles are visible to users. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Classify configuration by public or private status using names only. Review the client build configuration.”

**Screen 2 · Demonstrate on the app.** “With synthetic test identities, check one allowed and one disallowed action in your own test environment. For a public site verify editing requires owner access. For an AI feature confirm an anonymous request cannot spend the provider key.”

**Screen 3 · Show the result and fill the access checklist.** “Document results and block release on unintended access. If a credential was exposed, revoke and replace it before proceeding.”

**Close** “Here’s what counts as evidence. Allowed behaviour works and protected actions are denied without leaking values. If roles are unavailable, use a local permission test and flag the live check as pending. Add the result to today’s shared update.”

## day-06 — Make quality checks repeatable

**Opening** “Continuous integration runs the same checks for each proposed change. A green run is meaningful only when it covers the relevant behaviour. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Find the repository install, test and build commands. Confirm the Day 4 test runs locally.”

**Screen 2 · Demonstrate on the app.** “Use the existing pull request workflow or add the smallest compatible job with read-only permissions and test configuration.”

**Screen 3 · Show the result and fill the CI review sheet.** “Link the run to the preview revision. Verify the job actually ran the test and failed steps cannot be silently ignored.”

**Close** “Here’s what counts as evidence. The tested revision matches the preview and the core test ran. If local and CI results differ, compare runtime versions, lockfiles and test environment names. Add the result to today’s shared update.”

## day-07 — Find the slowest step

**Opening** “A long request might be waiting for an image, a remote API or a database. Identify the dominant delay before choosing a fix. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Repeat your baseline on the preview. Inspect the browser network waterfall or existing timing logs with synthetic data.”

**Screen 2 · Demonstrate on the app.** “Identify the slowest relevant step and compare its duration to the end-to-end time. For a database-backed app check repeated calls. For an AI feature time the model call on its own.”

**Screen 3 · Show the result and fill the clinic performance review.** “At the clinic demonstrate the test and timing, describe one likely cause and create a measured follow-up issue.”

**Close** “Here’s what counts as evidence. A reviewer can reproduce the observation and tell a hypothesis from a measurement. Parallel requests overlap. Use the critical path instead of adding every duration. Add the result to today’s shared update.”

## day-08 — Plan recovery before release

**Opening** “Rolling back code may leave changed data behind. A safe release accounts for both application and data recovery. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Record the last working revision, environment names and conditions for stopping a release.”

**Screen 2 · Demonstrate on the app.** “Identify a backup or export and rehearse recovery on a disposable copy. For static sites restore a prior build in preview.”

**Screen 3 · Show the result and fill the recovery runbook.** “Check a sample record or page after recovery. Document who can revert and how to verify success. Flag untested migrations. Record a go or hold decision for the pilot.”

**Close** “Here’s what counts as evidence. A safe rehearsal verifies the recovered state or the release remains blocked. If restoration is unavailable, keep data-changing releases out of the pilot until recovery is verified. Add the result to today’s shared update.”

## day-09 — Verify the live pilot

**Opening** “A successful build proves compilation. A smoke check confirms the deployed route, configuration and dependencies work together. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Confirm the Day 8 release decision is go and name the pilot URL you will test. Record the deployed revision.”

**Screen 2 · Demonstrate on the app.** “Open a clean session as a pilot user. Complete the core action with synthetic input and verify its result.”

**Screen 3 · Show the result and fill the deployment record.** “Check refresh behaviour and one restricted route if applicable. Stop invitations and use the recovery plan if a critical check fails.”

**Close** “Here’s what counts as evidence. A fresh user can complete the intended journey on the deployed revision. If only your existing session works, check redirects and environment-specific configuration names. Add the result to today’s shared update.”

## day-10 — Recover from a failed action

**Opening** “An interrupted request can leave the user unsure whether an action completed. Retrying blindly may create a duplicate. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “In local or preview mode simulate an offline request or rejected fixture during the main journey. For a static site use the form submission. For an AI feature use a model timeout.”

**Screen 2 · Demonstrate on the app.** “Check that the user sees a useful message and retains safe input. Restore connectivity and verify state before retrying.”

**Screen 3 · Show the result and fill the failure rehearsal.** “Retry once where safe and confirm exactly one intended result. Record recovery time and an issue for any discrepancy.”

**Close** “Here’s what counts as evidence. The user can recover without an unintended duplicate. If the operation has external effects, use a sandbox or mock and never trigger a real payment. Add the result to today’s shared update.”

## day-11 — Receive an alert and measure speed

**Opening** “An alert is useful when a person receives it and knows what to check. Pair availability with a representative journey time. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Configure one uptime or error alert through an available provider. Choose an owner and first diagnostic step.”

**Screen 2 · Demonstrate on the app.** “Use the provider test function or a harmless test event. Confirm receipt and mark the time.”

**Screen 3 · Show the result and fill the monitoring record.** “Repeat Day 1 measurements on the pilot. Record the median and a target. Separate environment differences from regressions.”

**Close** “Here’s what counts as evidence. A test reaches its owner and the live baseline has units and context. If delivery fails, verify the destination and notification settings before declaring monitoring ready. Add the result to today’s shared update.”

## day-12 — Estimate pilot costs

**Opening** “Monthly cost combines fixed commitments with metered usage. A free allowance can hide the cost of growth. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “List hosting, database, storage and external services actually used. Record currency, price source and date.”

**Screen 2 · Demonstrate on the app.** “For each service subtract the allowance from forecast units with a floor of zero. Multiply by the unit rate and add fixed fees. For an AI feature use requests or tokens as units.”

**Screen 3 · Show the result and fill the cost calculator.** “Compare expected and double usage. Record the first quota likely to bind and choose a spending threshold.”

**Close** “Here’s what counts as evidence. Both scenarios include fixed charges and the next limiting quota is named. If pricing is unknown mark the estimate incomplete. Separate currencies and stepped pricing. Add the result to today’s shared update.”

## day-13 — Bound usage before outreach

**Opening** “A notification warns you about spending. Only an enforced limit stops further consumption. Protect the resource most likely to exhaust its allowance. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Choose the costly or limited action from the Day 12 limiting quota. Define a pilot allowance and fallback behaviour.”

**Screen 2 · Demonstrate on the app.** “Configure a supported quota or application limit. For a static app use a hosting budget notification and a documented manual stop rule if caps are unavailable. For an AI feature cap requests per user and per day in your own code.”

**Screen 3 · Show the result and fill the usage control card.** “Check the boundary with a small local test fixture or provider test notification. Record whether protection is automatic or manual.”

**Close** “Here’s what counts as evidence. The recorded behaviour matches the actual protection and remaining risk. If enforcement cannot be verified, keep the audience limited and assign a person to act on warnings. Add the result to today’s shared update.”

## day-14 — Make the release decision

**Opening** “Pilot readiness is a decision for a defined audience. Evidence of a working journey cannot compensate for exposed data or an untested recovery path. Today we’ll use the same product we’re building in the cohort.”

**Screen 1 · Show the starting state.** “Collect the revision, reviewed pull request, live check, access results, recovery evidence, alert receipt and cost controls.”

**Screen 2 · Demonstrate on the app.** “Have a second person attempt the journey. Record blockers with owners and dates. Restrict scope or hold if critical checks fail.”

**Screen 3 · Show the result and fill the release assessment.** “Deliver the technical portion of the three-minute demo. State who can use the pilot and what would trigger a pause.”

**Close** “Here’s what counts as evidence. The pilot decision follows the evidence and explicitly names unresolved risks. If a reviewer cannot access the pilot, check invitation scope and repeat with a fresh session. Add the result to today’s shared update.”

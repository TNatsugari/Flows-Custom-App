# Feature Specification: Heat-Aware Maintenance Window Planner

**Feature Branch**: `001-heat-window-planner`  
**Created**: 2026-07-05  
**Status**: Draft  
**Input**: User description: "Maintenance planners need to pick maintenance windows using historical temperature trends so they avoid scheduling work during extreme heat. Show recommended windows and warn when a proposed date falls in a high-heat period."

## Clarifications

### Session 2026-07-05

- Q: How should "extreme heat" be defined for heat-risk classification? → A: 90th percentile — daily max temperature exceeds the 90th percentile for that calendar week at the selected facility (historical baseline).
- Q: What granularity should a maintenance window use? → A: Calendar week (Mon–Sun week block).
- Q: What should the planner select as the facility scope? → A: Custom Facility view instances from a dynamic list (not a fixed site count; jp-demo starts with three sites, more may be added later).

### Session 2026-07-05 (jp-demo data source)

- Q: jp-demo has three standalone temperature time series (not linked to assets). What is the data source? → A: Configured **temperature time series** list (`name` + CDF `externalId`) in `cdf-bindings.ts`. The planner selects a series by display name (e.g. "Tokyo Temperature"); analysis uses that series' historical daily max temperatures.
- Q: What default planning horizon should be pre-selected? → A: 12 months forward from today (planner can change).
- Q: How much historical temperature data is required before showing recommendations? → A: **2 years** minimum — block recommendations below this threshold.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View recommended low-heat windows (Priority: P1)

A maintenance planner opens the app, selects a facility and a planning horizon (default **12 months** forward, adjustable), and sees a ranked list of recommended **calendar-week** maintenance windows where historical temperature trends indicate lower heat exposure.

**Why this priority**: Delivers the core value — data-driven window recommendations — without requiring the planner to manually analyze temperature history.

**Independent Test**: Can be fully tested by selecting a facility and date range and verifying that at least three recommended windows appear with clear heat-risk indicators; delivers immediate scheduling guidance.

**Acceptance Scenarios**:

1. **Given** a facility with sufficient historical temperature data, **When** the planner selects a planning horizon, **Then** the system displays ranked maintenance window recommendations with heat-risk level for each window.
2. **Given** recommended windows are shown, **When** the planner reviews a window marked as low heat risk, **Then** the window includes the date range and a plain-language reason it is recommended (e.g. historically cooler period).
3. **Given** a facility with insufficient historical data for the selected horizon, **When** the planner requests recommendations, **Then** the system explains that recommendations cannot be generated and what data is missing.

---

### User Story 2 - Warn on high-heat date selection (Priority: P2)

A maintenance planner proposes or selects a specific maintenance start date. The system evaluates that date against historical temperature trends and warns if it falls in an extreme-heat period.

**Why this priority**: Prevents unsafe or inefficient scheduling even when the planner already has a date in mind — directly supports the safety goal from the app brief.

**Independent Test**: Can be fully tested by entering a known high-heat date and verifying a visible warning with explanation; delivers safety feedback without requiring the full recommendation flow.

**Acceptance Scenarios**:

1. **Given** a facility and a proposed maintenance date in an extreme-heat period, **When** the planner selects or confirms that date, **Then** the system shows a clear warning that the date has elevated heat exposure risk.
2. **Given** a proposed date in a low-heat period, **When** the planner selects or confirms that date, **Then** the system shows a positive or neutral heat-risk indicator with no blocking warning.
3. **Given** a warning is shown for a high-heat date, **When** the planner views the warning, **Then** the system suggests at least one alternative lower-heat window within the planning horizon.

---

### User Story 3 - Compare candidate windows (Priority: P3)

A maintenance planner shortlists two or more candidate maintenance windows and compares their heat-risk profiles side by side before finalizing a schedule.

**Why this priority**: Supports trade-off decisions when operations constraints narrow options — valuable but not required for an initial viable release.

**Independent Test**: Can be fully tested by selecting multiple candidate windows and verifying a comparison view shows heat risk, date range, and relative ranking for each; delivers decision support for planners juggling multiple options.

**Acceptance Scenarios**:

1. **Given** at least two candidate windows, **When** the planner adds them to a comparison view, **Then** each candidate shows heat-risk level, date range, and relative ranking.
2. **Given** a comparison view is open, **When** the planner removes a candidate, **Then** the comparison updates without losing other selections.

---

### Edge Cases

- What happens when historical temperature data has gaps (missing days or months)?
- How does the system handle a newly commissioned facility with less than **three years** of temperature history?
- What happens when the planner selects a planning horizon entirely in the future with no forecast data (historical-only analysis)?
- How does the system behave when two adjacent weeks have similar heat risk — are ties explained clearly?
- What happens when the planner changes facility mid-session — are prior recommendations cleared?
- What happens when a **new Facility instance** is added to CDF but has no linked temperature history yet?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow a maintenance planner to select a **temperature time series** from a configured list (`name` + CDF `externalId`). For jp-demo, three standalone temperature series are configured in `cdf-bindings.ts` (not asset-linked).
- **FR-002**: System MUST allow the planner to define a planning horizon (start and end date) for window recommendations, with a **default of 12 months forward from today** (planner may override).
- **FR-003**: System MUST analyze historical temperature trends for the selected facility over the planning horizon and produce ranked **calendar-week** maintenance window recommendations (Mon–Sun blocks).
- **FR-004**: System MUST classify each window or date with a heat-risk level (low, moderate, extreme) based on historical daily **max** temperature patterns, where **extreme** means exceeding the **90th percentile for that calendar week** at the selected facility.
- **FR-005**: System MUST display a clear warning when a planner selects or proposes a maintenance date classified as extreme heat risk.
- **FR-006**: System MUST provide plain-language explanations for why a window is recommended or flagged (not only numeric scores).
- **FR-007**: System MUST suggest at least one alternative lower-heat window when a high-heat date is proposed.
- **FR-008**: System MUST handle insufficient or gapped temperature history with an explicit message — not silent failure or misleading recommendations. Recommendations are **blocked** when fewer than **2 years** of temperature history exists for the selected time series.
- **FR-009**: System MUST allow the planner to compare two or more candidate windows side by side (heat risk, date range, relative rank).
- **FR-010**: System MUST default to read-only analysis; changing operations or production schedules is out of scope for this feature.

### Key Entities *(include if feature involves data)*

- **Facility / Site**: A **Facility view instance** in CDF representing a schedulable site; the planner selects one at a time from all available instances (jp-demo initially has three; the list grows as new instances are added).
- **Planning horizon**: The date range within which maintenance windows may be scheduled; defaults to **12 months** forward from today.
- **Temperature history**: Historical temperature readings associated with the facility, used to infer typical and extreme heat periods.
- **Maintenance window**: A **calendar-week** (Mon–Sun) date range suitable for scheduling maintenance work; heat risk is assessed for the week as a whole using daily max temperatures within that week.
- **Heat-risk classification**: A labeled assessment (low / moderate / extreme) for a window or date. **Extreme** = daily max temperature exceeds the 90th percentile for that calendar week at the facility (historical baseline). Moderate and low are below that threshold, split at defined lower bands during implementation planning.
- **Window recommendation**: A ranked suggestion pairing a maintenance window with heat-risk level and explanation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A planner can obtain ranked maintenance window recommendations for a selected facility and horizon in under 2 minutes.
- **SC-002**: 100% of planner-selected dates classified as extreme heat receive a visible warning before the planner proceeds.
- **SC-003**: At least 90% of pilot planners (internal demo users) report that heat-risk labels are understandable without training (post-demo survey or structured feedback).
- **SC-004**: Zero maintenance windows are presented as "recommended" when underlying temperature history is insufficient (**fewer than 3 years**) — the system shows an explicit data-gap message instead.
- **SC-005**: When a high-heat date is proposed, the system surfaces at least one alternative lower-heat window within the same planning horizon in 100% of cases where alternatives exist.

## Assumptions

- Target users are maintenance planners working at an office desk on a desktop (per app brief).
- Temperature history is available in Cognite Data Fusion for demo facilities in the jp-demo project.
- Analysis uses historical temperature patterns only; weather forecasting for future periods is out of scope for v1.
- **Extreme heat** is defined as daily **max** temperature exceeding the **90th percentile for that calendar week** at the selected facility, using historical baseline data (confirmed 2026-07-05).
- Maintenance windows are **calendar weeks (Mon–Sun)**; recommendations and comparisons operate at week granularity (confirmed 2026-07-05).
- Facility scope comes from **Facility view instances** in CDF via a dynamic list (jp-demo has three sites initially; additional instances may be added without redeploying the app).
- Default planning horizon is **12 months forward from today**; planner can adjust start and end dates (confirmed 2026-07-05).
- At least **3 years** of historical temperature data are required per facility before recommendations are shown; facilities below this threshold receive an explicit insufficient-data message (confirmed 2026-07-05).
- One facility is analyzed at a time; multi-site batch comparison is out of scope for v1.
- The planner does not need to edit or create maintenance work orders in this feature — scheduling recommendations and warnings only.
- Authentication and project access follow standard Fusion / CDF sign-in; no separate login flow is required.

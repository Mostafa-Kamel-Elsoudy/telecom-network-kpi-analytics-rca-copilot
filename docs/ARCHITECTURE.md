# Application Architecture

## Runtime model

This release is a static, client-side web application. The browser loads index.html; the document contains the markup, styles, inline SVG assets, preset telemetry, CSV parsing, correlation rules, visualisation rendering, and report generation.

There is no API server, database connection, authentication layer, or live network integration in this release.

## Processing flow

1. Select a preset, upload a CSV, or edit raw telemetry.
2. Parse and validate the CSV header and numeric fields.
3. Calculate a Z-score for every telemetry row.
4. Infer a supported alarm code when the supplied code is NONE and a metric rule matches.
5. Rank root-cause candidates by network layer, configured rule priority, and absolute Z-score.
6. Suppress configured downstream symptoms while preserving the original rows.
7. Refresh the KPI strip, topology, alarm table, signal scope, RCA summary, and printable report.

## Root-cause ranking

A row can become a root-cause candidate when it is anomalous and its alarm code has a configured root rule. Candidates are ranked by physical network layer, rule priority, and absolute Z-score. A fallback candidate is an investigation lead, not proof of causality.

## Alarm suppression

Each configured root rule defines child alarm codes. An anomalous child can be marked as Suppressed Symptom. Selected downstream alarms such as LOF, MS_AIS, BDI_RDI, CRC_HIGH, OSPF_DOWN, and IP_LINK_DOWN may also be suppressed after a recognized physical-layer root cause.

Suppression changes the display classification; it does not delete the original telemetry row.

## Browser UI modules

- Topology: five selectable network stages and status highlighting.
- KPI strip: key measured values and incident state.
- Alarm stream: searchable and filterable correlation results.
- Signal scope: OTDR trace, microwave RSL / QAM view, or normalized KPI trend.
- RCA panel: pinned root event, evidence, and recommended checks.
- Loopback tester: client-side inward/outward selection and Non-GNE outward-loop protection.
- Report modal: builds a report from the current processed rows and opens the browser print dialog.

## Future backend path

A production-oriented extension could move ingestion and correlation into a Python service, persist normalized telemetry in PostgreSQL, and expose results through an authenticated API. The Python / SQL panel in the application is a discussion aid for that architecture; it is not wired into the browser runtime in this version.

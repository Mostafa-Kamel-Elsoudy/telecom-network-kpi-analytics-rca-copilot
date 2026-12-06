# Telecom Network KPI Analytics & Automated RCA Copilot

**Author:** Mostafa Kamel Elsoudy  
**Focus:** Python / SQL / Rule-Based Alarm Correlation & KPI Anomaly Engine

A browser-based telecom engineering workbench for exploring KPI anomalies, correlating alarm events, and generating a deterministic root-cause investigation and field action plan across an end-to-end transmission path.

The application is delivered as a **single self-contained `index.html`**. Its CSS, inline SVG network schematic, and JavaScript engine are embedded in that file. There is no build step and no JavaScript package dependency. Google Fonts (`Inter` and `JetBrains Mono`) are loaded from Google Fonts when an internet connection is available; the application itself runs locally in the browser.

## Features

- **Interactive end-to-end network view** covering Access Site & Power, Microwave, SDH, DWDM Fiber, and IP/MPLS Core & NMS.
- **Seven synthetic incident presets** covering healthy operation, fiber cut, microwave rain fade, asymmetric low RSL, dish side-lobe misalignment, site power outage, and a power/link trace mismatch.
- **CSV ingestion and validation** for user-supplied telemetry.
- **Statistical anomaly scoring** using `Z = (value - baseline_mean) / baseline_std`, with `|Z| >= 3` treated as an anomaly.
- **Rule-based alarm correlation** that infers selected alarm codes from anomalous metrics, ranks root-cause candidates by network layer and rule priority, and suppresses configured downstream symptoms.
- **Live alarm table** with search, status filtering, and secondary-alarm hiding.
- **SVG signal scopes** for OTDR, microwave RSL / QAM, and KPI Z-score trends.
- **Root-cause summary and NOC / field runbook** generated from the current input data.
- **Loopback safety interlock** that blocks an outward loopback on a Non-GNE node to protect the ECC / DCN management path.
- **Printable incident report** with telemetry evidence and a site PAT acceptance checklist.
- **Python / SQL reference panel** showing how the browser-side pipeline could be implemented in a backend stack.

## Quick start

1. Download or clone this repository.
2. Open `index.html` in a current version of Chrome, Edge, or Firefox.
3. Select an incident preset, or use **Upload CSV** to load a telemetry file from `samples/`.
4. Use **Edit Raw Logs** to modify values and select **Run Correlation Engine** to reprocess the data.
5. Inspect the alarm table, signal scope, root-cause action plan, and printable RCA report.

No `npm install`, Python environment, database, or local server is required to run the current browser application.

## Sample telemetry files

| File | Scenario | Expected primary rule |
| --- | --- | --- |
| `samples/healthy-network.csv` | Healthy Network | No root cause |
| `samples/fiber-cut-34km.csv` | Fiber Cut (34 km) | `FIBER_CUT` |
| `samples/heavy-rain-microwave.csv` | Heavy Rain on Microwave | `MW_RAIN_FADE` |
| `samples/one-way-low-rsl-hardware-fault.csv` | One-Way Low RSL (Hardware Fault) | `FE_PA_OUTPUT_LOW` |
| `samples/dish-side-lobe-misalignment.csv` | Dish Side-Lobe Misalignment | `MW_ALIGNMENT_ERROR` |
| `samples/site-power-outage-battery.csv` | Site Power Outage (-48V Battery) | `AC_MAINS_FAIL` |
| `samples/normal-power-link-down-trace-mismatch.csv` | Normal Power / Link Down (Trace Mismatch) | `MW_LOS` |

All bundled telemetry is synthetic and intended for demonstration and testing. It does not represent a live operator network.

## CSV format

The parser expects these column names (case-insensitive):

```csv
timestamp,node,layer,alarm_code,metric,value,baseline_mean,baseline_std
```

- `timestamp`: event time or sample time; may be blank.
- `node`: network element or logical node name.
- `layer`: expected values are `Access`, `Microwave`, `SDH`, `Optical`, or `IP`.
- `alarm_code`: explicit alarm code, or `NONE` when the engine should infer a known code from the metric and Z-score.
- `metric`: KPI / telemetry identifier.
- `value`: observed numeric value.
- `baseline_mean`: configured baseline mean for that metric.
- `baseline_std`: configured baseline standard deviation; must be greater than zero.

See [`docs/CSV_FORMAT.md`](docs/CSV_FORMAT.md) for field definitions and validation rules.

## How the correlation pipeline works

1. Parse and validate the CSV header and numeric fields.
2. Calculate the Z-score for every telemetry row.
3. Mark rows with `|Z| >= 3` as anomalous.
4. Infer a supported alarm code when the input code is `NONE` and the metric matches a known inference rule.
5. Select a root-cause candidate using the configured physical-layer order, rule priority, and absolute Z-score.
6. Mark configured parent-child alarms and selected downstream alarms as `Suppressed Symptom` when they are anomalous.
7. Refresh the topology state, KPI strip, alarm table, signal scope, root-cause summary, and report from the processed rows.

The rule map is deterministic and inspectable in `index.html`; a readable overview is in [`docs/ENGINEERING_RULES.md`](docs/ENGINEERING_RULES.md). This is an **ITU-T-inspired parent/child correlation model**, not a complete implementation of every ITU-T alarm hierarchy or vendor-specific alarm semantics.

## Architecture and implementation notes

- `index.html` — complete browser application: HTML, CSS, inline SVG, CSV parser, Z-score calculations, correlation rules, UI rendering, and report generation.
- `samples/` — synthetic CSV telemetry for the seven built-in scenarios.
- `docs/` — architecture, CSV schema, and rule documentation.
- `tests/` — Node.js smoke tests for the embedded parser and correlation rules.
- `.github/workflows/pages.yml` — optional GitHub Pages deployment workflow.

### Important scope boundary

The **working engine in this version runs in JavaScript inside the browser**. The Python / SQL panel is a reference implementation view for discussing a future backend architecture; it is not an active Python service or database connection. The app does not connect to live NMS platforms, network elements, or operator telemetry feeds.

The thresholds, alarm relationships, and sample values are demonstration settings. Before any operational use, they must be reviewed and calibrated against the relevant vendor equipment, network design, alarm dictionary, and approved NOC procedures. The loopback control is a browser-side safety demonstration; it does not send commands to equipment.

## Run the smoke tests

Node.js 18 or newer is required for the optional tests. The application itself does not require Node.js.

```bash
npm test
```

The tests use Node's built-in test runner and do not install third-party packages.

## Publish with GitHub Pages

The repository includes a GitHub Actions workflow at `.github/workflows/pages.yml`.

1. Push the repository to GitHub with the default branch named `main`.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **GitHub Actions** as the source.
4. Push to `main` (or manually run the workflow from the Actions tab).

After the workflow succeeds, GitHub Pages will publish the root `index.html` as the project website.

## License

No open-source license is included in this repository. Unless a license is added, the project remains under the author's default copyright; reuse and redistribution are not automatically granted.

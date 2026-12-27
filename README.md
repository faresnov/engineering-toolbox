# Engineering Toolbox

**Free, local-first engineering calculators and editable worksheets by Fares Al-Shubeilat.**

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE) [![Release](https://img.shields.io/badge/version-1.2.0-29634b)](VERSION)

## Start here

[Product overview and worked example](https://faresnov.com/software/engineering-toolbox) · [Versioned release v1.2.0](https://github.com/faresnov/engineering-toolbox/releases/tag/v1.2.0) · [Technical guide](docs/VALIDATION.md) · [Open free calculators](https://faresnov.com/tools/)

**Documented fictional example:** Interactive calculators: **16** · Editable worksheets: **12** · Fictional OEE: **77.08%** · Fictional takt time: **42 s**.

The OEE and takt examples are independent teaching fixtures; they are not measured performance from a particular facility.

**[Launch Engineering Toolbox](https://faresnov.com/tools/)** · [Shopfloor Insights](https://faresnov.com/open-source/shopfloor-app) · [Engineering ecosystem](https://faresnov.com/engineering)

| Calculator | Worked fictional example |
|---|---|
| [OEE](https://faresnov.com/tools/oee-calculator) | 77.08% OEE |
| [First-pass yield](https://faresnov.com/tools/first-pass-yield-calculator) | 33.33% FPY vs 66.67% latest-pass |
| [Takt & capacity](https://faresnov.com/tools/takt-time-calculator) | 42 s takt, 560 modeled pieces |
| [Line bottleneck](https://faresnov.com/tools/line-bottleneck-simulator) | 80 to 90 pieces/hour |
| [Process capability](https://faresnov.com/tools/process-capability-calculator) | Cpk 1.33 |
| [Nominal battery energy](https://faresnov.com/tools/battery-energy-calculator) | 2.56 kWh nominal |
| [Torque tolerance](https://faresnov.com/tools/torque-tolerance-calculator) | 45–55 N·m numerical band |
| [Downtime Pareto](https://faresnov.com/tools/downtime-pareto-calculator) | 70 min grouped downtime |
| [I-MR control chart](https://faresnov.com/tools/imr-control-chart) | Individual and moving-range limits and crossings |
| [Crossed Gage R&R ANOVA](https://faresnov.com/tools/gage-rr-anova-calculator) | Repeatability, reproducibility, part variation |
| [MTBF and reliability](https://faresnov.com/tools/mtbf-reliability-calculator) | Constant-hazard model and zero-failure bound |
| [Discrete-event line simulator](https://faresnov.com/tools/discrete-event-line-simulator) | Seeded finite-buffer blocking and throughput |

Open each calculator for equations, editable examples, charts, JSON exports, print view and interpretation limitations. All calculations run in the browser. No login is needed. [Twelve original editable worksheets](https://faresnov.com/tools/#templates) support risk analysis, problem solving, time studies and loss logging. The [manufacturing Excel template library](https://faresnov.com/tools/engineering-templates) includes a consolidated workbook, individual CSV and Markdown previews, and worked fictional examples.

## Develop locally

Requires Node.js 22+; no package installations or external dependencies.

```sh
node --test tests/*.test.mjs
node scripts/build.mjs
node scripts/serve.mjs
```

Open http://localhost:8080/tools/ after starting the development server. The site uses file-based HTML and extensionless paths; this server maps them locally. The `dist/tools` directory contains generated pages and assets; the website deploys these into its static public root.

## Validation and responsible use

[Validation guide](docs/VALIDATION.md) · [Calculation functions](src/calculators.mjs) · [Worked examples and assumptions](src/catalog.mjs) · [Core tests](tests/calculators.test.mjs) · [Advanced tests](tests/advanced.test.mjs)

The examples are fictional; no employer records or proprietary production code are included. Results are educational engineering estimates, not operational safety guidance, equipment settings, certified calculations or product-release decisions. Process capability requires a suitable variation estimate and separate stability evaluation; battery energy is nominal arithmetic only.

## New in v1.2.0

- [FMEA educational risk ranking](https://faresnov.com/tools/fmea-risk-prioritization-calculator) — ordinal RPN, separate severity review; not Action Priority.
- [Line balance](https://faresnov.com/tools/line-balance-calculator) — station load, theoretical efficiency and station lower bound.
- [Preventive maintenance planner](https://faresnov.com/tools/preventive-maintenance-planner) — use approved meter-hour intervals.
- [Two-proportion comparison](https://faresnov.com/tools/two-proportion-test-calculator) — descriptive difference and guarded normal approximation.
- Four worksheets for FMEA, control plans, 8D and maintenance. 16 calculators and 12 worksheets in total.

[Knowledge center](https://faresnov.com/knowledge-center) · [Open-source impact](https://faresnov.com/impact) · [Security](SECURITY.md)

## Cite this software

**Current version:** Al-Shubeilat, F. (2026). *Engineering Toolbox* (v1.2.0) [Computer software]. Zenodo. [10.5281/zenodo.25622784](https://doi.org/10.5281/zenodo.25622784).

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25622784.svg)](https://doi.org/10.5281/zenodo.25622784)

**Version 1.1.0:** Al-Shubeilat, F. (2026). *Engineering Toolbox* (v1.1.0) [Computer software]. Zenodo. [10.5281/zenodo.25621975](https://doi.org/10.5281/zenodo.25621975).

**Earlier version 1.0.1:** Al-Shubeilat, F. (2026). *Engineering Toolbox* (v1.0.1) [Computer software]. Zenodo. [10.5281/zenodo.25621784](https://doi.org/10.5281/zenodo.25621784). The [all-versions DOI](https://doi.org/10.5281/zenodo.25621783) resolves to the latest archived version.

Use GitHub’s “Cite this repository” option or [CITATION.cff](CITATION.cff). Author: [Fares Al-Shubeilat (ORCID)](https://orcid.org/0009-0005-3147-0691). Include the version and URL when publishing reproducible work.

## Contribute

Report defects with a small invented example, expected result and actual output. Suggestions for additional documented calculations are welcome. Please do not attach employer datasets or confidential information.

MIT licensed.

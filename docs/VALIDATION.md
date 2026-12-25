# Validation and calculation boundaries

Version 1.0.1. The calculator engine is pure JavaScript; the browser views consume the same functions as the test suite. Run `node --test tests/*.test.mjs` to reproduce the known-answer and invalid-input tests.

| Calculator | Known-answer check | Key limitation |
|---|---|---|
| OEE | 480 min, 60 min downtime, 30 s ideal cycle, 760 total / 740 good -> 77.08% | Correct time/loss boundaries and a defensible ideal cycle are required. |
| Yield | 3 units, 4 attempts, 2 passing attempts, 1 first pass, 2 latest pass -> 33.33%, 66.67%, 50% | Windowed first record may not be first-ever attempt. |
| Takt | 420 min, demand 600, cycle 45 s -> 42 s takt, 560 modeled pieces | Idealized rate; no variation or extra losses modeled. |
| Bottleneck | 34/45/40/32 s, 20% hypothetical station 2 reduction -> 80 to 90 pcs/h | A steady-state serial model, not discrete-event simulation. |
| Capability | 9/11 specs, mean 10.2, sigma 0.2 -> Cpk 1.3333 | No inference of process stability or distribution. |
| Battery | Abstract 4 x 2, 3.2 V, 100 Ah -> 2.56 kWh nominal | Nominal arithmetic only, not a pack design. |
| Torque | Fictional 50 target, 10%, actual 54.2 -> 45 to 55 | Numerical range check only. |
| Pareto | Fictional 25+5, 20, 15, 5 minutes -> 70 minutes | Input durations must be mutually exclusive. |

Test error cases and edge cases (undefined factors, inconsistent counts, negative capability index, tied bottlenecks, duplicate downtime reasons). Check rounding separately from exact computations. JSON export contains inputs, result and software version. When inputs change, the display clears until Calculate is pressed again.

The worksheet templates are independent, generic starting points, not reproductions of proprietary standards, or a substitute for customer-approved forms. Document local scale definitions, ownership and verification methods.

## Advanced calculators (v1.1.0)

- I-MR: adjacent absolute ranges and estimated three-sigma limits; short histories and zero variation are flagged.
- Crossed ANOVA Gage R&R: balanced part/operator replicates, interaction retained, nonnegative variance estimates. Test fixtures check known variance components.
- Reliability: constant-hazard repairable-system model; MTBF is undefined with zero failures and a one-sided 95% bound is displayed.
- Three-station simulation: reproducible seeded service times, finite intermediate buffers, blocking after service and saturated input. Tests verify a deterministic case, repeatability, and station-time conservation.

Use representative study designs, validate model assumptions and retain the exact inputs before drawing operational conclusions. These tools are not a substitute for a qualified MSA, reliability or simulation study.


## v1.2 validation additions

| Utility | Known-answer check |
|---|---|
| FMEA RPN | 6 × 9 × 5 = 270; scores constrained to integer 1–10 |
| Line balance | 35,45,30 s at 40 s takt: one overload, efficiency 81.48% |
| Maintenance | Current 100 h, last 80 h, interval 10 h: 10 h overdue |
| Two proportions | 50/100 vs 70/100, z ≈ 2.886751, p ≈ 0.003892; small expected counts withheld |

These utilities are educational, not equipment or product approval methods. Tests include invalid-input cases.

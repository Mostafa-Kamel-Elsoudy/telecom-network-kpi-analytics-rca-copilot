# Synthetic Sample Data

Each CSV file is a separate, self-contained incident. Upload one file at a time through the application's Upload CSV control.

| File | Expected primary rule |
| --- | --- |
| healthy-network.csv | No root cause |
| fiber-cut-34km.csv | FIBER_CUT |
| heavy-rain-microwave.csv | MW_RAIN_FADE |
| one-way-low-rsl-hardware-fault.csv | FE_PA_OUTPUT_LOW |
| dish-side-lobe-misalignment.csv | MW_ALIGNMENT_ERROR |
| site-power-outage-battery.csv | AC_MAINS_FAIL |
| normal-power-link-down-trace-mismatch.csv | MW_LOS |

All records are synthetic engineering examples, not live network data.

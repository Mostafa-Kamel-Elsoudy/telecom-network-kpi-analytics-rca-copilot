# CSV Telemetry Format

The application accepts a comma-separated UTF-8 file with the following required header fields. Header matching is case-insensitive.

| Column | Type | Required | Meaning |
| --- | --- | --- | --- |
| timestamp | Text | Header required; value may be blank | Event or sample timestamp |
| node | Text | Yes | Network element or logical node |
| layer | Text | Yes | Access, Microwave, SDH, Optical, or IP |
| alarm_code | Text | Yes | Alarm identifier, or NONE for supported metric-based inference |
| metric | Text | Yes | KPI or telemetry name |
| value | Number | Yes | Observed measurement |
| baseline_mean | Number | Yes | Baseline mean for the metric |
| baseline_std | Number | Yes | Baseline standard deviation; must be greater than zero |

## Example

```csv
timestamp,node,layer,alarm_code,metric,value,baseline_mean,baseline_std
03:58:00,MW-HOP-01,Microwave,MW_RSL_LOW,MW_RSL,-68,-39,3
03:58:00,FO-SPAN-01,Optical,NONE,OPTICAL_RX_POWER,-12,-12,2
```

## Validation

- A header and at least one telemetry row are required.
- All eight column names must exist.
- node, layer, alarm_code, and metric must not be empty.
- value, baseline_mean, and baseline_std must be finite numeric values.
- baseline_std must be strictly greater than zero.
- Quoted fields and escaped double quotes are supported by the parser.

## Z-score

For each row, the engine calculates:

`Z = (value - baseline_mean) / baseline_std`

A row is treated as anomalous when the absolute Z-score is greater than or equal to 3. The implementation uses the baseline values supplied in the CSV; it does not estimate a baseline from historical time series.

# Engineering Rule Map

The browser engine uses a deterministic rule map intended for a portfolio demonstration. Validate it against real network alarm dictionaries and vendor semantics before operational use.

## Configured root-cause codes

| Root code | Layer | Typical evidence |
| --- | --- | --- |
| AC_MAINS_FAIL | Access | AC input failure; battery discharge and radio alarms may follow |
| DC_BUS_LOW | Access | DC bus moves outside its configured baseline |
| MW_RAIN_FADE | Microwave | Rain attenuation rises and receive level / modulation degrades |
| FE_PA_OUTPUT_LOW | Microwave | Far-end power amplifier output is below baseline |
| NE_LNPA_GAIN_LOW | Microwave | Near-end low-noise amplifier gain is below baseline |
| MW_ALIGNMENT_ERROR | Microwave | Azimuth error indicates possible side-lobe alignment |
| MW_LOS | Microwave | Microwave link-state loss |
| MW_RSL_LOW | Microwave | Receive signal level is below baseline |
| FIBER_CUT | Optical | Explicit fiber-cut event or anomalous fiber event metric |
| OPTICAL_LOS | Optical | Optical receiver reports loss of signal |
| OPTICAL_RX_LOW | Optical | Optical receive power is below baseline |

## Metric-to-alarm inference

When alarm_code is NONE and a row is anomalous, supported metric rules can infer an alarm code. Examples include low RSL, low optical receive power, fiber event, AC input state, DC bus voltage, far-end PA output, near-end LNPA gain, azimuth error, rain attenuation, microwave link state, QAM order, OSPF neighbor, radio status, LLVD state, BLVD state, IDU status, and battery discharge state.

## Interpretation limits

- The engine uses a fixed three-sigma threshold; it does not calculate seasonality, rolling baselines, persistence, or change-point detection.
- Root-cause ranking is deterministic and prioritizes the earliest configured network layer. It is not a probabilistic causal model.
- Alarm suppression is a configured parent/child relationship map inspired by common telecom alarm hierarchies. It is not a complete ITU-T or vendor implementation.
- The engine can only correlate rows supplied in the current CSV; missing telemetry can change the inferred root cause.

# Tool #73 Currency Converter — Architecture & Metrological Research

## 1. Specifications & ISO 4217 Currency Standards
- **Standard**: ISO 4217 Three-letter alpha-3 currency codes (e.g. `USD`, `EUR`, `GBP`, `JPY`, `VND`).
- **Data Scope**: 170+ fiat currencies and major trade units supported via Open Exchange Rates API.
- **Base Peg**: All upstream exchange rates are expressed relative to `USD` base (`1 USD = rate X`).
- **Cross-Currency Formula**:
  $$\text{Target Amount} = \left(\frac{\text{Amount}}{\text{Rate}_{\text{From}}}\right) \times \text{Rate}_{\text{To}}$$
- **Direct Exchange Rate**:
  $$\text{Direct Rate} = \frac{\text{Rate}_{\text{To}}}{\text{Rate}_{\text{From}}}$$

## 2. Metrological Precision & Micro-Currencies
- **Standard Currencies**: Formatted to 2 to 4 decimal places depending on magnitude.
- **Micro-Rate Currencies (e.g. VND, IDR, KHR)**:
  When rates drop below $0.001$ (e.g. $1\text{ VND} \approx 0.000039\text{ USD}$), truncate precision to 6 significant decimals to prevent premature rounding to zero.
- **Direct & Inverse Rate Symmetry**:
  - Direct rate: $1\text{ FROM} = X\text{ TO}$
  - Inverse rate: $1\text{ TO} = Y\text{ FROM}$ where $Y = \frac{\text{Rate}_{\text{From}}}{\text{Rate}_{\text{To}}}$

## 3. Resilience, Offline Fallback & Multi-Tier Caching
- **Multi-tier Caching**:
  - Tier 1: In-memory reactive state.
  - Tier 2: `localStorage` cache under key `et_currency_rates_v4` with a 30-minute TTL (`TTL_MS = 1_800_000`).
  - Tier 3: Hardcoded static `FALLBACK_RATES` dated `FALLBACK_DATE = '2025-01-01'` for zero-network environments.
- **Graceful Degradation**:
  Network failures seamlessly switch telemetry to `{ type: 'offline', date: FALLBACK_DATE }` without breaking UI calculations.

## 4. Universal Engine Contract Alignment
- Conforms strictly to `ToolEngineContract<CurrencyConverterEngineInput, CurrencyConverterExecuteOptions, CurrencyConverterResultData>`.
- Supports `AbortSignal` for user-cancelled conversions.
- Non-blocking progress notification stages (10% init, 50% calculating, 100% complete).
- Clean input sanitization handling French spaces (`\u00A0`, `\u202F`), comma decimals, and negative inputs.

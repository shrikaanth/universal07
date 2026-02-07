# Universal Cables - Incentive Calculation Logic

This document explains how the incentive system calculates amounts based on production entries.

## 1. Core Concepts

### Incentive Types
The system supports three primary calculation methods for a scheme:

1.  **METER_BASED (Default / Standard)**
    *   **Used for:** Most machines (Extrusion, Sheathing, etc.)
    *   **Logic:**
        1.  Rounds down quantity to the nearest 100 (e.g., `7650` -> `7600`).
        2.  Applies slab rates to this rounded quantity.
    *   **Formula:** `Counted Meters = FLOOR(Qty / 100) * 100`

2.  **TIME_ADJUSTED (Efficiency Based)**
    *   **Used for:** Lapping machines or setup-heavy processes.
    *   **Logic:** Adjusts the quantity based on speed relative to a standard shift (usually 8 hours).
    *   **Formula:** `Adjusted Qty = (Actual Qty * Standard Hours) / Actual Hours`
    *   *Example:* If you produce 1000m in 4 hours (Standard 8h), Adjusted Qty = 2000m. You get paid for 2000m.

3.  **HOURLY_ONLY**
    *   **Used for:** Helpers or maintenance.
    *   **Logic:** Pays a fixed hourly rate regardless of quantity.
    *   **Formula:** `Amount = Actual Hours * Hourly Rate`

---

## 2. Calculation Modes (Slabs)

Once the "Qualifying Quantity" (Counted or Adjusted) is determined, the system applies rates using one of two modes:

### A. FLAT_ON_TOTAL (Most Common)
*   **Logic:** Finds the single slab range that the Total Quantity falls into and applies that rate to the ENTIRE quantity.
*   **Example:**
    *   Slab 1: 0 - 5000 @ Rs 10
    *   Slab 2: 5001 - 10000 @ Rs 20
    *   Production: **6000**
    *   **Calculation:** 6000 falls in Slab 2.
    *   **Result:** `6000 * 20 = 120,000`

### B. INCREMENTAL_TIERS (Progressive)
*   **Logic:** Splits the quantity across multiple slabs. You only get the higher rate for the quantity *above* the threshold.
*   **Example:**
    *   Slab 1: 0 - 5000 @ Rs 10
    *   Slab 2: 5001 - 10000 @ Rs 20
    *   Production: **6000**
    *   **Calculation:**
        *   First 5000 @ Rs 10 = 50,000
        *   Next 1000 @ Rs 20 = 20,000
    *   **Result:** `50,000 + 20,000 = 70,000`

---

## 3. Rate Units

The system supports the following units for rates defined in Slabs:

*   **`per_100_meter`** / **`Rs_per_100mtr`**:
    *   Rate is applied for every 100 meters.
    *   Formula: `(Qty / 100) * Rate_Value`
    *   *Example:* 7600m @ Rs 10 per 100m = `76 * 10 = Rs 760`

*   **`per_meter`** / **`Rs_per_mtr`**:
    *   Rate is applied for every single meter.
    *   Formula: `Qty * Rate_Value`

*   **`Rs_per_hour`**:
    *   Used for HOURLY_ONLY mode.
    *   Formula: `Hours * Rate_Value`

---

## 4. Bonuses

Additional bonuses are calculated on top of the slab incentive:

*   **Size Changeover**: `Count * Rate` (e.g., Rs 50 per changeover).
*   **Fault Repair**: `Count * Rate`.
*   These rules are defined per machine in the backend (`machine_bonus_rules`).

---

## 5. Troubleshooting "Wrong" Calculations

If the calculation looks wrong, check the following:

1.  **Rate Unit**: Is the rate `per_meter` or `per_100_meter`?
    *   If you expect Rs 1000 but get Rs 10, check if you selected `per_100_meter` but entered a per-meter rate.
    
2.  **Calculation Mode**: Is it `Flat` or `Incremental`?
    *   `Incremental` will usually result in a lower total amount than `Flat` for the same rates.

3.  **Rounding**:
    *   METER_BASED mode ignores the last <100 meters (e.g., 7650 -> 7600).

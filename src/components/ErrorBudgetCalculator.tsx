import { useId, useMemo, useState } from 'react';
import { useHydrated } from './useHydrated';
import styles from './widgets.module.css';

/**
 * ErrorBudgetCalculator (T4 / TN2, RT-4 / U3) — an SLO / error-budget /
 * availability calculator built as a useHydrated-guarded island.
 *
 * Static-first (the TN2 resolution / U3 invariant): the component ALWAYS
 * renders a precomputed static <table> of common SLO targets × windows with
 * the allowed-downtime budget computed at render time from pure literals —
 * no JS runtime is needed for those numbers to be correct and visible. A
 * no-JS visitor (or the pre-hydration paint) gets the full reference table.
 *
 * Once hydrated, interactive inputs (target SLO % + window) ENHANCE the table
 * with a live, custom calculation. The table is never removed.
 *
 * Math (verified):
 *   error_budget_minutes = window_minutes * (1 - slo / 100)
 *   e.g. 99.9% over 30d  = 43200 * 0.001   = 43.2 min   ✓
 *        99.99% over 365d = 525600 * 0.0001 = 52.56 min  ✓
 *        99%   over 30d   = 43200 * 0.01    = 432 min = 7.2 h ✓
 */

/** Supported observation windows. Minutes are exact (no leap handling). */
interface Window {
  /** UI key, e.g. "30d". */
  key: string;
  /** Human label, e.g. "30 days". */
  label: string;
  /** Length of the window in days. */
  days: number;
}

const WINDOWS: Window[] = [
  { key: '28d', label: '28 days', days: 28 },
  { key: '30d', label: '30 days', days: 30 },
  { key: '90d', label: '90 days', days: 90 },
  { key: '365d', label: '365 days', days: 365 },
];

/** Windows shown as columns in the static reference table. */
const TABLE_WINDOWS = WINDOWS.filter((w) => ['30d', '90d', '365d'].includes(w.key));

/** Common SLO targets (%) shown as rows in the static reference table. */
const TABLE_SLOS = [99, 99.5, 99.9, 99.95, 99.99];

const minutesInWindow = (days: number): number => days * 24 * 60;

/** Pure core: allowed downtime (error budget) in minutes for an SLO over a window. */
export function errorBudgetMinutes(sloPercent: number, days: number): number {
  return minutesInWindow(days) * (1 - sloPercent / 100);
}

/** Format a minute count as a human-readable duration, e.g. "43m 12s". */
function humanizeMinutes(totalMinutes: number): string {
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) return '—';
  const totalSeconds = Math.round(totalMinutes * 60);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (seconds || parts.length === 0) parts.push(`${seconds}s`);
  return parts.join(' ');
}

/** Compact minutes display, e.g. "43.2 min". */
function formatMinutes(m: number): string {
  if (!Number.isFinite(m) || m < 0) return '—';
  const rounded = Math.round(m * 100) / 100;
  return `${rounded} min`;
}

export interface ErrorBudgetCalculatorProps {
  /** Optional heading above the widget. */
  caption?: string;
}

export default function ErrorBudgetCalculator({
  caption = 'Error-budget calculator',
}: ErrorBudgetCalculatorProps) {
  const hydrated = useHydrated();
  const baseId = useId();

  const [sloInput, setSloInput] = useState('99.9');
  const [windowKey, setWindowKey] = useState('30d');

  const result = useMemo(() => {
    const slo = Number.parseFloat(sloInput);
    const win = WINDOWS.find((w) => w.key === windowKey) ?? WINDOWS[1];
    if (!Number.isFinite(slo) || slo < 0 || slo > 100) {
      return { valid: false as const, win };
    }
    const budgetMin = errorBudgetMinutes(slo, win.days);
    const perDayMin = errorBudgetMinutes(slo, 1);
    return {
      valid: true as const,
      slo,
      win,
      budgetMin,
      perDayMin,
    };
  }, [sloInput, windowKey]);

  return (
    <div className={styles.widget}>
      {caption ? <div className={styles.widgetHeader}>{caption}</div> : null}
      <div className={styles.body}>
        {/* Interactive enhancement — only present once hydrated. */}
        {hydrated ? (
          <>
            <div className={styles.ebControls}>
              <div className={styles.ebField}>
                <label className={styles.ebLabel} htmlFor={`${baseId}-slo`}>
                  Target SLO (%)
                </label>
                <input
                  id={`${baseId}-slo`}
                  className={styles.ebInput}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="any"
                  value={sloInput}
                  onChange={(e) => setSloInput(e.target.value)}
                />
              </div>
              <div className={styles.ebField}>
                <label className={styles.ebLabel} htmlFor={`${baseId}-window`}>
                  Time window
                </label>
                <select
                  id={`${baseId}-window`}
                  className={styles.ebSelect}
                  value={windowKey}
                  onChange={(e) => setWindowKey(e.target.value)}
                >
                  {WINDOWS.map((w) => (
                    <option key={w.key} value={w.key}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.ebResult} aria-live="polite">
              {result.valid ? (
                <>
                  <p className={styles.ebHeadline}>
                    {result.slo}% over {result.win.label} ={' '}
                    {humanizeMinutes(result.budgetMin)} of error budget
                  </p>
                  <p className={styles.ebSub}>
                    Allowed downtime: {formatMinutes(result.budgetMin)} (
                    {humanizeMinutes(result.budgetMin)})
                  </p>
                  <p className={styles.ebSub}>
                    Budget per day: {humanizeMinutes(result.perDayMin)} (
                    {formatMinutes(result.perDayMin)})
                  </p>
                </>
              ) : (
                <p className={styles.ebError}>
                  Enter an SLO between 0 and 100 (e.g. 99.9).
                </p>
              )}
            </div>
          </>
        ) : null}

        {/* Static fallback — ALWAYS rendered. Numbers are computed at render
            time from literals, so they are correct with zero JS runtime. */}
        <div className={styles.matrixWrap}>
          <table className={styles.matrix}>
            <caption className={styles.srOnly}>
              Allowed downtime (error budget) by SLO target and time window
            </caption>
            <thead>
              <tr>
                <th scope="col">SLO target</th>
                {TABLE_WINDOWS.map((w) => (
                  <th key={w.key} scope="col">
                    {w.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE_SLOS.map((slo) => (
                <tr key={slo}>
                  <th scope="row">{slo}%</th>
                  {TABLE_WINDOWS.map((w) => {
                    const m = errorBudgetMinutes(slo, w.days);
                    return (
                      <td key={w.key}>
                        {formatMinutes(m)}
                        <br />
                        <span className={styles.matrixHint}>
                          {humanizeMinutes(m)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className={styles.ebCaption}>
          This reference table is always available, with or without
          JavaScript. The SLO and window inputs above are a progressive
          enhancement that computes a custom error budget once the page is
          interactive. Error budget = window minutes × (1 − SLO ÷ 100).
        </p>
      </div>
    </div>
  );
}

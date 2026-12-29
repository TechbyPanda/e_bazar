"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { ANALYTICS_LABELS as LABELS } from "@/features/analytics/analytics.constants";
import type { DaySales } from "@/features/analytics/analytics.types";
import { getAxisMax } from "@/features/analytics/utils/getAxisMax";
import { formatPrice, formatRupees } from "@/lib/money";
import { formatDay } from "@/lib/formatDate";
import styles from "./SalesChart.module.css";

function describe({ day, totalPaise, orderCount }: DaySales) {
  return `${formatDay(day)}: ${formatPrice(totalPaise)} · ${LABELS.orderCount(orderCount)}`;
}

// One column per day. The line above it shows the chosen day, so nothing floats over the chart or off a phone's screen.
export function SalesChart({ days }: { days: DaySales[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const lastIndex = days.length - 1;
  const axisMax = getAxisMax(Math.max(...days.map((day) => day.totalPaise)));
  const activeDay = activeIndex === null ? undefined : days[activeIndex];

  // Past either end counts as the first or the last day.
  function toValidIndex(index: number) {
    return Math.min(Math.max(index, 0), lastIndex);
  }

  // The whole height above a day counts, so a small column is as easy to point at as a tall one.
  function chooseByPointer(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) / width) * days.length);
    setActiveIndex(toValidIndex(index));
  }

  function chooseByKey(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActiveIndex((current) => (current === null ? lastIndex : toValidIndex(current + step)));
  }

  return (
    <div className={styles.chart}>
      <p role="status" className={activeDay ? styles.readout : styles.hint}>
        {activeDay ? describe(activeDay) : LABELS.chartHint}
      </p>
      <div className={styles.plot}>
        {[axisMax, axisMax / 2, 0].map((tick) => (
          <span key={tick} className={styles.tick} style={{ bottom: `${(tick / axisMax) * 100}%` }}>
            <span className={styles.tickLabel}>{formatRupees(tick)}</span>
          </span>
        ))}
        <div
          role="group"
          aria-label={LABELS.perDay}
          tabIndex={0}
          className={styles.columns}
          onPointerDown={chooseByPointer}
          onPointerMove={chooseByPointer}
          onPointerLeave={() => setActiveIndex(null)}
          onKeyDown={chooseByKey}
          onBlur={() => setActiveIndex(null)}
        >
          {days.map(({ day, totalPaise }, index) => (
            <span key={day} className={styles.slot}>
              <span
                className={index === activeIndex ? styles.activeColumn : styles.column}
                style={{ height: `${(totalPaise / axisMax) * 100}%` }}
              />
            </span>
          ))}
        </div>
      </div>
      <p className={styles.dates} aria-hidden="true">
        {[0, Math.floor(lastIndex / 2), lastIndex].map((index) => (
          <span key={index}>{days[index] && formatDay(days[index].day)}</span>
        ))}
      </p>
    </div>
  );
}

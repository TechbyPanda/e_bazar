"use client";

import { useEffect, useRef, useState } from "react";
import { EXPORT_LABELS as LABELS } from "@/features/admin/admin.constants";
import sharedStyles from "@/styles/shared.module.css";
import { downloadCsv } from "@/features/admin/utils/downloadCsv";
import { saveFile } from "@/features/admin/utils/saveFile";
import styles from "./ExportOrders.module.css";

type ExportState =
  | { step: "ready" }
  // total stays as it was at the start: changing the filter meanwhile doesn't change a running export.
  | { step: "running"; done: number; total: number }
  | { step: "done"; count: number }
  | { step: "cancelled" }
  | { step: "failed" };

type ExportOrdersProps = { href: string; total: number };

export function ExportOrders({ href, total }: ExportOrdersProps) {
  const [state, setState] = useState<ExportState>({ step: "ready" });
  const running = useRef<AbortController>(null);

  // Leaving the page stops the download.
  useEffect(() => () => running.current?.abort(), []);

  async function startExport() {
    const controller = new AbortController();
    running.current = controller;
    setState({ step: "running", done: 0, total });
    try {
      const { file, rowCount } = await downloadCsv(href, {
        signal: controller.signal,
        onProgress: (done) => setState({ step: "running", done, total }),
      });
      // Sweden writes dates as 2026-12-31, which sorts well in a folder, and this keeps the person's own time zone.
      saveFile(file, `orders-${new Date().toLocaleDateString("sv-SE")}.csv`);
      setState({ step: "done", count: rowCount });
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error(error);
      setState({ step: "failed" });
    }
  }

  function cancelExport() {
    running.current?.abort();
    setState({ step: "cancelled" });
  }

  const isRunning = state.step === "running";

  return (
    <div className={styles.export}>
      <div className={sharedStyles.actions}>
        <button
          type="button"
          className={sharedStyles.secondary}
          disabled={isRunning || total === 0}
          onClick={startExport}
        >
          {getButtonText(state, total)}
        </button>
        {isRunning && (
          <button type="button" className={sharedStyles.secondary} onClick={cancelExport}>
            {LABELS.cancel}
          </button>
        )}
      </div>
      {isRunning && (
        <p className={styles.progress}>
          <progress
            aria-label={LABELS.progressName}
            value={Math.min(state.done, state.total)}
            max={state.total}
          />
          {LABELS.progress(Math.min(state.done, state.total), state.total)}
        </p>
      )}
      {/* Always there, so a screen reader notices the text that appears in it. */}
      <p role="status" className={state.step === "failed" ? styles.failed : sharedStyles.muted}>
        {getMessage(state)}
      </p>
    </div>
  );
}

function getButtonText(state: ExportState, total: number): string {
  if (state.step === "running") return LABELS.running;
  if (total === 0) return LABELS.nothing;
  return state.step === "failed" ? LABELS.retry : LABELS.start(total);
}

function getMessage(state: ExportState): string {
  if (state.step === "done") return LABELS.done(state.count);
  if (state.step === "cancelled") return LABELS.cancelled;
  return state.step === "failed" ? LABELS.failed : "";
}

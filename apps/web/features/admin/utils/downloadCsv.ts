const LINE_FEED = 10;

type DownloadOptions = { signal: AbortSignal; onProgress: (rowCount: number) => void };

/**
 * Downloads a CSV file and reports how many rows have arrived. Throws when it is cancelled or breaks off half-way, so a
 * file with missing orders is never saved.
 */
export async function downloadCsv(url: string, { signal, onProgress }: DownloadOptions) {
  const response = await fetch(url, { signal });
  if (!response.ok || !response.body) throw new Error(`The export answered ${response.status}`);

  const parts: Uint8Array<ArrayBuffer>[] = [];
  let lineCount = 0;
  // The first line holds the column names.
  const getRowCount = () => Math.max(0, lineCount - 1);

  const reader = response.body.getReader();
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    parts.push(part.value);
    // Every order is exactly one line: the API takes line breaks out of the cells.
    for (const byte of part.value) if (byte === LINE_FEED) lineCount += 1;
    onProgress(getRowCount());
  }
  return { file: new Blob(parts, { type: "text/csv" }), rowCount: getRowCount() };
}

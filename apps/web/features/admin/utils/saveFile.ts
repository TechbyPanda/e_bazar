/** Hands a file made in the browser to the browser's own downloads. */
export function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Later, because some browsers only start reading the file after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

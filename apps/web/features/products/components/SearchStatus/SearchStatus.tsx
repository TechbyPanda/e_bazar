"use client";

import { useEffect, useState } from "react";
import { SEARCH_LABELS } from "@/features/products/products.constants";
import hiddenStyles from "@/features/products/styles/visuallyHidden.module.css";

type SearchStatusProps = {
  count: number;
};

// Screen readers announce changes inside role="status" (a polite live region), but often not a region that
// appears with its text already in it. So it starts empty and the effect fills it in.
export function SearchStatus({ count }: SearchStatusProps) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    setMessage(SEARCH_LABELS.found(count));
  }, [count]);

  return (
    <p role="status" className={hiddenStyles.visuallyHidden}>
      {message}
    </p>
  );
}

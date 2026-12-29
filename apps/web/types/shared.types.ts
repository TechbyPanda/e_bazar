// One page of a list, as the API answers it.
export type Page<TItem> = {
  items: TItem[];
  page: number;
  total: number;
  totalPages: number;
};

// What the small forms in a table row hand back: a problem, or what was done.
export type RowActionState = { error: string | null; done: string | null };

"use client";

import Link from "next/link";
import { useRef } from "react";
import { ROUTES } from "@/constants/routes";
import { Avatar } from "@/features/auth/components/Avatar/Avatar";
import { serveWalkInAction } from "@/features/walkIns/walkIns.actions";
import { WALK_IN_LABELS as LABELS } from "@/features/walkIns/walkIns.constants";
import type { WalkIn } from "@/features/walkIns/walkIns.types";
import styles from "./SwitchMenu.module.css";

const MENU_ID = "switch-walk-in";

// Changes the customer without leaving the page. The browser's own popover, like AccountMenu.
export function SwitchMenu({ others }: { others: WalkIn[] }) {
  const menuRef = useRef<HTMLDivElement>(null);
  const close = () => menuRef.current?.hidePopover();

  async function serve(formData: FormData) {
    // Stay here, with the search and page number that are in the address.
    formData.set("next", `${window.location.pathname}${window.location.search}`);
    close();
    await serveWalkInAction(formData);
  }

  return (
    <>
      <button type="button" popoverTarget={MENU_ID} className={styles.trigger}>
        {LABELS.switch} <span aria-hidden="true">▾</span>
      </button>
      <div ref={menuRef} id={MENU_ID} popover="auto" className={styles.menu}>
        {others.length > 0 && (
          <ul className={styles.list} aria-label={LABELS.switchTo}>
            {others.map(({ id, name, itemCount }) => (
              <li key={id}>
                <form action={serve}>
                  <input type="hidden" name="id" value={id} />
                  <button type="submit" className={styles.item}>
                    <Avatar name={name} />
                    <span className={styles.person}>
                      <span className={styles.name}>{name}</span>{" "}
                      <span className={styles.muted}>{LABELS.items(itemCount)}</span>
                    </span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <Link href={ROUTES.walkIns} className={styles.all} onClick={close}>
          {LABELS.manage}
        </Link>
      </div>
    </>
  );
}

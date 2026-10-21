import { useState } from "react";
import { useDisclosure } from "@mantine/hooks";

/** Shared modal/edit/confirm state for the back-office CRUD pages. */
export function useCrud<T>() {
  const [formOpen, formHandlers] = useDisclosure(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<T | null>(null);

  const openCreate = () => {
    setEditing(null);
    formHandlers.open();
  };
  const openEdit = (row: T) => {
    setEditing(row);
    formHandlers.open();
  };

  return {
    formOpen,
    closeForm: formHandlers.close,
    editing,
    openCreate,
    openEdit,
    confirmTarget,
    setConfirmTarget,
  };
}

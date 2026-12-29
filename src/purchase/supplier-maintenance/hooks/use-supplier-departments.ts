import { useRef, useState } from "react";

import {
  createEmptyDepartmentDraft,
  createInitialSupplierDepartments,
} from "@/purchase/supplier-maintenance/data/department-mock-data";
import type {
  SupplierDepartmentDraft,
  SupplierDepartmentRow,
} from "@/purchase/supplier-maintenance/types/department.types";

const REQUIRED_MESSAGE = "Department is required.";

/**
 * Holds the Department tab state above the tab panel so switching tabs
 * preserves rows, the inline-add draft and the row currently being edited.
 */
export function useSupplierDepartments() {
  const [rows, setRows] = useState<SupplierDepartmentRow[]>(createInitialSupplierDepartments);
  const [draft, setDraft] = useState<SupplierDepartmentDraft>(createEmptyDepartmentDraft);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<SupplierDepartmentDraft>(createEmptyDepartmentDraft);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const idCounter = useRef(0);

  const changeDraft = <Key extends keyof SupplierDepartmentDraft>(
    key: Key,
    value: SupplierDepartmentDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === "department") setDraftError(null);
  };

  const clearOtherDefaults = (list: SupplierDepartmentRow[], keepId?: string) =>
    list.map((row) =>
      row.isDefault && row.id !== keepId ? { ...row, isDefault: false } : row,
    );

  const addDepartment = () => {
    if (draft.department.trim() === "") {
      setDraftError(REQUIRED_MESSAGE);
      return;
    }

    idCounter.current += 1;
    const newRow: SupplierDepartmentRow = {
      ...draft,
      department: draft.department.trim(),
      id: `dept-new-${idCounter.current}`,
    };
    setRows((current) =>
      clearOtherDefaults([...current, newRow], newRow.isDefault ? newRow.id : undefined),
    );
    setDraft(createEmptyDepartmentDraft());
    setDraftError(null);
  };

  const startEdit = (row: SupplierDepartmentRow) => {
    const { id, ...values } = row;
    setEditingId(id);
    setEditDraft(values);
    setEditError(null);
  };

  const changeEdit = <Key extends keyof SupplierDepartmentDraft>(
    key: Key,
    value: SupplierDepartmentDraft[Key],
  ) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    if (key === "department") setEditError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (editDraft.department.trim() === "") {
      setEditError(REQUIRED_MESSAGE);
      return;
    }

    setRows((current) => {
      const updated = current.map((row) =>
        row.id === editingId
          ? { ...editDraft, department: editDraft.department.trim(), id: editingId }
          : row,
      );
      return editDraft.isDefault ? clearOtherDefaults(updated, editingId) : updated;
    });
    setEditingId(null);
    setEditDraft(createEmptyDepartmentDraft());
    setEditError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(createEmptyDepartmentDraft());
    setEditError(null);
  };

  const requestDelete = (id: string) => setPendingDeleteId(id);

  const cancelDelete = () => setPendingDeleteId(null);

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    setRows((current) => current.filter((row) => row.id !== id));
    if (editingId === id) cancelEdit();
    setPendingDeleteId(null);
  };

  return {
    rows,
    draft,
    draftError,
    editingId,
    editDraft,
    editError,
    pendingDeleteId,
    changeDraft,
    addDepartment,
    startEdit,
    changeEdit,
    saveEdit,
    cancelEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}

export type SupplierDepartmentsState = ReturnType<typeof useSupplierDepartments>;

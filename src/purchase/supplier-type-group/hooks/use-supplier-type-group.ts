import { useMemo, useRef, useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import {
  createEmptySupplierTypeGroupDraft,
  createInitialSupplierTypeGroups,
} from "@/purchase/supplier-type-group/data/supplier-type-group-mock-data";
import type {
  SupplierTypeGroupDraft,
  SupplierTypeGroupRow,
  SupplierTypeGroupSort,
  SupplierTypeGroupSortKey,
} from "@/purchase/supplier-type-group/types/supplier-type-group.types";

export const SUPPLIER_TYPE_GROUP_PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_SUPPLIER_TYPE_GROUP_PAGE_SIZE = 10;
const REQUIRED_MESSAGE = "Group and Description are required.";

function compareRows(
  first: SupplierTypeGroupRow,
  second: SupplierTypeGroupRow,
  sort: SupplierTypeGroupSort,
) {
  const firstValue = first[sort.key];
  const secondValue = second[sort.key];
  if (firstValue === secondValue) return 0;
  if (firstValue === "") return 1;
  if (secondValue === "") return -1;
  const comparison = firstValue.localeCompare(secondValue, undefined, {
    numeric: true,
    sensitivity: "base",
  });
  return sort.direction === "asc" ? comparison : -comparison;
}

export function useSupplierTypeGroup() {
  const message = useAppMessage();
  const [rows, setRows] = useState<SupplierTypeGroupRow[]>(createInitialSupplierTypeGroups);
  const [sort, setSort] = useState<SupplierTypeGroupSort>({
    key: "group",
    direction: "asc",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_SUPPLIER_TYPE_GROUP_PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<SupplierTypeGroupDraft>(
    createEmptySupplierTypeGroupDraft,
  );
  const [draft, setDraft] = useState<SupplierTypeGroupDraft>(createEmptySupplierTypeGroupDraft);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [pendingCancelEdit, setPendingCancelEdit] = useState(false);
  const idCounter = useRef(0);

  const sortedRows = useMemo(
    () =>
      rows
        .map((row, index) => ({ row, index }))
        .sort((first, second) => {
          const comparison = compareRows(first.row, second.row, sort);
          return comparison === 0 ? first.index - second.index : comparison;
        })
        .map(({ row }) => row),
    [rows, sort],
  );

  const totalRows = sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedRows = useMemo(
    () => sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [currentPage, pageSize, sortedRows],
  );

  const toggleSort = (key: SupplierTypeGroupSortKey) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" },
    );
    setPage(1);
  };

  const changePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const changeDraft = <Key extends keyof SupplierTypeGroupDraft>(
    key: Key,
    value: SupplierTypeGroupDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setDraftError(null);
  };

  const addRow = () => {
    if (draft.group.trim() === "" || draft.description.trim() === "") {
      setDraftError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    idCounter.current += 1;
    const newRow: SupplierTypeGroupRow = {
      group: draft.group.trim(),
      description: draft.description.trim(),
      id: `stg-new-${idCounter.current}`,
    };
    setRows((current) => [...current, newRow]);
    setDraft(createEmptySupplierTypeGroupDraft());
    setDraftError(null);
    message.success("Supplier type group added.");
  };

  const startEdit = (row: SupplierTypeGroupRow) => {
    const { id, ...values } = row;
    setEditingId(id);
    setEditDraft(values);
    setEditError(null);
    setPendingCancelEdit(false);
  };

  const changeEdit = <Key extends keyof SupplierTypeGroupDraft>(
    key: Key,
    value: SupplierTypeGroupDraft[Key],
  ) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    setEditError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (editDraft.group.trim() === "" || editDraft.description.trim() === "") {
      setEditError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    setRows((current) =>
      current.map((row) =>
        row.id === editingId
          ? {
              group: editDraft.group.trim(),
              description: editDraft.description.trim(),
              id: editingId,
            }
          : row,
      ),
    );
    setEditingId(null);
    setEditDraft(createEmptySupplierTypeGroupDraft());
    setEditError(null);
    setPendingCancelEdit(false);
    message.success("Supplier type group updated.");
  };

  const discardEdit = () => {
    setEditingId(null);
    setEditDraft(createEmptySupplierTypeGroupDraft());
    setEditError(null);
    setPendingCancelEdit(false);
  };

  const editingRow = rows.find((row) => row.id === editingId) ?? null;
  const hasEditChanges =
    editingRow !== null &&
    (editDraft.group !== editingRow.group || editDraft.description !== editingRow.description);

  const cancelEdit = () => {
    if (!editingId) return;
    if (hasEditChanges) {
      setPendingCancelEdit(true);
      return;
    }
    discardEdit();
  };

  const dismissCancelEdit = () => setPendingCancelEdit(false);

  const requestDelete = (id: string) => setPendingDeleteId(id);
  const cancelDelete = () => setPendingDeleteId(null);

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    const remainingRows = rows.filter((row) => row.id !== id);
    const remainingPages = Math.max(1, Math.ceil(remainingRows.length / pageSize));

    setRows(remainingRows);
    setPage((current) => Math.min(current, remainingPages));
    if (editingId === id) discardEdit();
    setPendingDeleteId(null);
    message.success("Supplier type group deleted.");
  };

  const pendingDeleteRow = rows.find((row) => row.id === pendingDeleteId) ?? null;

  return {
    rows: pagedRows,
    totalRows,
    totalPages,
    page: currentPage,
    pageSize,
    sort,
    toggleSort,
    changePageSize,
    setPage,
    editingId,
    editingRow,
    editDraft,
    editError,
    draft,
    draftError,
    pendingDeleteRow,
    pendingCancelEdit,
    changeDraft,
    addRow,
    startEdit,
    changeEdit,
    saveEdit,
    cancelEdit,
    dismissCancelEdit,
    discardEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}

export type SupplierTypeGroupState = ReturnType<typeof useSupplierTypeGroup>;

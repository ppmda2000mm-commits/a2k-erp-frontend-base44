import { useMemo, useRef, useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import {
  createEmptySupplierAccountGroupDraft,
  createInitialSupplierAccountGroups,
} from "@/purchase/supplier-account-group/data/supplier-account-group-mock-data";
import type {
  SupplierAccountGroupDraft,
  SupplierAccountGroupRow,
  SupplierAccountGroupSort,
  SupplierAccountGroupSortKey,
} from "@/purchase/supplier-account-group/types/supplier-account-group.types";

export const SUPPLIER_ACCOUNT_GROUP_PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_SUPPLIER_ACCOUNT_GROUP_PAGE_SIZE = 10;
const REQUIRED_MESSAGE = "Group and Description are required.";

function matchesGroupFilter(row: SupplierAccountGroupRow, filterText: string) {
  const term = filterText.trim().toLocaleLowerCase();
  return !term || row.group.toLocaleLowerCase().includes(term);
}

function compareRows(
  first: SupplierAccountGroupRow,
  second: SupplierAccountGroupRow,
  sort: SupplierAccountGroupSort,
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

export function useSupplierAccountGroup() {
  const message = useAppMessage();
  const [rows, setRows] = useState<SupplierAccountGroupRow[]>(createInitialSupplierAccountGroups);
  const [filterText, setFilterTextState] = useState("");
  const [sort, setSort] = useState<SupplierAccountGroupSort>({
    key: "group",
    direction: "asc",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_SUPPLIER_ACCOUNT_GROUP_PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<SupplierAccountGroupDraft>(
    createEmptySupplierAccountGroupDraft,
  );
  const [draft, setDraft] = useState<SupplierAccountGroupDraft>(
    createEmptySupplierAccountGroupDraft,
  );
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const idCounter = useRef(0);

  const filteredRows = useMemo(
    () => rows.filter((row) => matchesGroupFilter(row, filterText)),
    [filterText, rows],
  );

  const sortedRows = useMemo(
    () =>
      filteredRows
        .map((row, index) => ({ row, index }))
        .sort((first, second) => {
          const comparison = compareRows(first.row, second.row, sort);
          return comparison === 0 ? first.index - second.index : comparison;
        })
        .map(({ row }) => row),
    [filteredRows, sort],
  );

  const totalRows = sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedRows = useMemo(
    () => sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [currentPage, pageSize, sortedRows],
  );

  const setFilterText = (value: string) => {
    setFilterTextState(value);
    setPage(1);
  };

  const toggleSort = (key: SupplierAccountGroupSortKey) => {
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

  const changeDraft = <Key extends keyof SupplierAccountGroupDraft>(
    key: Key,
    value: SupplierAccountGroupDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === "group" || key === "description") setDraftError(null);
  };

  const addRow = () => {
    if (draft.group.trim() === "" || draft.description.trim() === "") {
      setDraftError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    idCounter.current += 1;
    const newRow: SupplierAccountGroupRow = {
      ...draft,
      group: draft.group.trim(),
      description: draft.description.trim(),
      id: `sag-new-${idCounter.current}`,
    };
    setRows((current) => [...current, newRow]);
    setDraft(createEmptySupplierAccountGroupDraft());
    setDraftError(null);
    message.success("Supplier account group added.");
  };

  const startEdit = (row: SupplierAccountGroupRow) => {
    const { id, ...values } = row;
    setEditingId(id);
    setEditDraft(values);
    setEditError(null);
  };

  const changeEdit = <Key extends keyof SupplierAccountGroupDraft>(
    key: Key,
    value: SupplierAccountGroupDraft[Key],
  ) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    if (key === "group" || key === "description") setEditError(null);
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
              ...editDraft,
              group: editDraft.group.trim(),
              description: editDraft.description.trim(),
              id: editingId,
            }
          : row,
      ),
    );
    setEditingId(null);
    setEditDraft(createEmptySupplierAccountGroupDraft());
    setEditError(null);
    message.success("Supplier account group updated.");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(createEmptySupplierAccountGroupDraft());
    setEditError(null);
  };

  const requestDelete = (id: string) => setPendingDeleteId(id);
  const cancelDelete = () => setPendingDeleteId(null);

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    const remainingRows = rows.filter((row) => row.id !== id);
    const remainingFilteredRows = remainingRows.filter((row) =>
      matchesGroupFilter(row, filterText),
    ).length;
    const remainingPages = Math.max(1, Math.ceil(remainingFilteredRows / pageSize));

    setRows(remainingRows);
    setPage((current) => Math.min(current, remainingPages));
    if (editingId === id) cancelEdit();
    setPendingDeleteId(null);
    message.success("Supplier account group deleted.");
  };

  const pendingDeleteRow = rows.find((row) => row.id === pendingDeleteId) ?? null;

  return {
    rows: pagedRows,
    totalRows,
    totalPages,
    page: currentPage,
    pageSize,
    filterText,
    setFilterText,
    isFiltered: filterText.trim() !== "",
    sort,
    toggleSort,
    changePageSize,
    setPage,
    editingId,
    editDraft,
    editError,
    draft,
    draftError,
    pendingDeleteRow,
    changeDraft,
    addRow,
    startEdit,
    changeEdit,
    saveEdit,
    cancelEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}

export type SupplierAccountGroupState = ReturnType<typeof useSupplierAccountGroup>;

import { useMemo, useRef, useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import {
  createEmptyItemAccountGroupDraft,
  createInitialItemAccountGroups,
} from "@/purchase/item-account-group/data/item-account-group-mock-data";
import type {
  ItemAccountGroupDraft,
  ItemAccountGroupFilters,
  ItemAccountGroupRow,
  ItemAccountGroupSort,
  ItemAccountGroupSortKey,
} from "@/purchase/item-account-group/types/item-account-group.types";

export const ITEM_ACCOUNT_GROUP_PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_ITEM_ACCOUNT_GROUP_PAGE_SIZE = 10;
const REQUIRED_MESSAGE = "Name is required.";

const DEFAULT_FILTERS: ItemAccountGroupFilters = {
  status: "all",
  name: "",
  description: "",
  stock: false,
  service: false,
};

function matchesFilters(row: ItemAccountGroupRow, filters: ItemAccountGroupFilters) {
  if (filters.status === "active" && !row.active) return false;

  const nameTerm = filters.name.trim().toLocaleLowerCase();
  if (nameTerm && !row.name.toLocaleLowerCase().includes(nameTerm)) return false;

  const descriptionTerm = filters.description.trim().toLocaleLowerCase();
  if (descriptionTerm && !row.description.toLocaleLowerCase().includes(descriptionTerm)) {
    return false;
  }

  if (filters.stock && filters.service) return true;
  if (filters.stock && row.type !== "Stock") return false;
  if (filters.service && row.type !== "Service") return false;
  return true;
}

function compareRows(
  first: ItemAccountGroupRow,
  second: ItemAccountGroupRow,
  sort: ItemAccountGroupSort,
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

function normalizeDraft(draft: ItemAccountGroupDraft): ItemAccountGroupDraft {
  return {
    ...draft,
    name: draft.name.trim(),
    description: draft.description.trim(),
    salesAccount: draft.salesAccount.trim(),
    purchaseAccount: draft.purchaseAccount.trim(),
    costOfSalesAccount: draft.costOfSalesAccount.trim(),
    issueAccount: draft.issueAccount.trim(),
    salesReturnAccount: draft.salesReturnAccount.trim(),
    purchaseReturnAccount: draft.purchaseReturnAccount.trim(),
    stockAdjustAccount: draft.stockAdjustAccount.trim(),
    receiptAccount: draft.receiptAccount.trim(),
    stockAccount: draft.stockAccount.trim(),
    closingStockAccount: draft.closingStockAccount.trim(),
  };
}

export function useItemAccountGroup() {
  const message = useAppMessage();
  const [rows, setRows] = useState<ItemAccountGroupRow[]>(createInitialItemAccountGroups);
  const [filters, setFilters] = useState<ItemAccountGroupFilters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<ItemAccountGroupSort>({ key: "name", direction: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_ITEM_ACCOUNT_GROUP_PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<ItemAccountGroupDraft>(
    createEmptyItemAccountGroupDraft,
  );
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const idCounter = useRef(0);

  const filteredRows = useMemo(
    () => rows.filter((row) => matchesFilters(row, filters)),
    [filters, rows],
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

  const isFiltered =
    filters.status !== "all" ||
    filters.name.trim() !== "" ||
    filters.description.trim() !== "" ||
    filters.stock ||
    filters.service;

  const changeFilter = <Key extends keyof ItemAccountGroupFilters>(
    key: Key,
    value: ItemAccountGroupFilters[Key],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const toggleSort = (key: ItemAccountGroupSortKey) => {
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

  const addNew = () => {
    idCounter.current += 1;
    const id = `iag-new-${idCounter.current}`;
    const draft = createEmptyItemAccountGroupDraft();
    const nextTotalPages = Math.max(
      1,
      Math.ceil((rows.length + 1) / pageSize),
    );

    setFilters(DEFAULT_FILTERS);
    setRows((current) => [...current, { ...draft, id, active: true }]);
    setEditingId(id);
    setEditDraft(draft);
    setEditError(null);
    setPendingDeleteId(null);
    setPage(nextTotalPages);
    message.info("New product account group added. Enter details and save.");
  };

  const startEdit = (row: ItemAccountGroupRow) => {
    setEditingId(row.id);
    setEditDraft({
      name: row.name,
      description: row.description,
      type: row.type,
      salesAccount: row.salesAccount,
      purchaseAccount: row.purchaseAccount,
      costOfSalesAccount: row.costOfSalesAccount,
      issueAccount: row.issueAccount,
      salesReturnAccount: row.salesReturnAccount,
      purchaseReturnAccount: row.purchaseReturnAccount,
      stockAdjustAccount: row.stockAdjustAccount,
      receiptAccount: row.receiptAccount,
      stockAccount: row.stockAccount,
      closingStockAccount: row.closingStockAccount,
    });
    setEditError(null);
  };

  const changeEdit = <Key extends keyof ItemAccountGroupDraft>(
    key: Key,
    value: ItemAccountGroupDraft[Key],
  ) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    setEditError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const values = normalizeDraft(editDraft);
    if (values.name === "") {
      setEditError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    setRows((current) =>
      current.map((row) =>
        row.id === editingId ? { ...row, ...values, id: editingId } : row,
      ),
    );
    setEditingId(null);
    setEditDraft(createEmptyItemAccountGroupDraft());
    setEditError(null);
    message.success("Product account group updated.");
  };

  const cancelEdit = () => {
    if (editingId?.startsWith("iag-new-")) {
      setRows((current) => current.filter((row) => row.id !== editingId));
    }
    setEditingId(null);
    setEditDraft(createEmptyItemAccountGroupDraft());
    setEditError(null);
  };

  const requestDelete = (id: string) => setPendingDeleteId(id);
  const cancelDelete = () => setPendingDeleteId(null);

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    const remainingRows = rows.filter((row) => row.id !== id);
    const remainingPages = Math.max(1, Math.ceil(remainingRows.length / pageSize));

    setRows(remainingRows);
    setPage((current) => Math.min(current, remainingPages));
    if (editingId === id) {
      setEditingId(null);
      setEditDraft(createEmptyItemAccountGroupDraft());
      setEditError(null);
    }
    setPendingDeleteId(null);
    message.success("Product account group deleted.");
  };

  const pendingDeleteRow = rows.find((row) => row.id === pendingDeleteId) ?? null;

  return {
    rows: pagedRows,
    totalRows,
    totalPages,
    page: currentPage,
    pageSize,
    sort,
    filters,
    isFiltered,
    toggleSort,
    changeFilter,
    resetFilters,
    changePageSize,
    setPage,
    editingId,
    editDraft,
    editError,
    pendingDeleteRow,
    addNew,
    startEdit,
    changeEdit,
    saveEdit,
    cancelEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}

export type ItemAccountGroupState = ReturnType<typeof useItemAccountGroup>;

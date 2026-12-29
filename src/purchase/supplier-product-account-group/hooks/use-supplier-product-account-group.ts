import { useMemo, useRef, useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import {
  createEmptySupplierProductAccountGroupDraft,
  createInitialSupplierProductAccountGroups,
} from "@/purchase/supplier-product-account-group/data/supplier-product-account-group-mock-data";
import type {
  SupplierProductAccountGroupDraft,
  SupplierProductAccountGroupRow,
  SupplierProductAccountGroupSort,
  SupplierProductAccountGroupSortKey,
} from "@/purchase/supplier-product-account-group/types/supplier-product-account-group.types";

export const SUPPLIER_PRODUCT_ACCOUNT_GROUP_PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_SUPPLIER_PRODUCT_ACCOUNT_GROUP_PAGE_SIZE = 10;
const REQUIRED_MESSAGE =
  "Supplier group, product group, purchase account and purchase return account are required.";

function compareRows(
  first: SupplierProductAccountGroupRow,
  second: SupplierProductAccountGroupRow,
  sort: SupplierProductAccountGroupSort,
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

function hasAllSelections(draft: SupplierProductAccountGroupDraft) {
  return (
    draft.suppGroup.trim() !== "" &&
    draft.productGroup.trim() !== "" &&
    draft.purchAccount.trim() !== "" &&
    draft.purchReturnAccount.trim() !== ""
  );
}

export function useSupplierProductAccountGroup() {
  const message = useAppMessage();
  const [rows, setRows] = useState<SupplierProductAccountGroupRow[]>(
    createInitialSupplierProductAccountGroups,
  );
  const [sort, setSort] = useState<SupplierProductAccountGroupSort>({
    key: "suppGroup",
    direction: "asc",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_SUPPLIER_PRODUCT_ACCOUNT_GROUP_PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<SupplierProductAccountGroupDraft>(
    createEmptySupplierProductAccountGroupDraft,
  );
  const [draft, setDraft] = useState<SupplierProductAccountGroupDraft>(
    createEmptySupplierProductAccountGroupDraft,
  );
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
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

  const toggleSort = (key: SupplierProductAccountGroupSortKey) => {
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

  const changeDraft = <Key extends keyof SupplierProductAccountGroupDraft>(
    key: Key,
    value: SupplierProductAccountGroupDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setDraftError(null);
  };

  const addRow = () => {
    if (!hasAllSelections(draft)) {
      setDraftError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    idCounter.current += 1;
    const newRow: SupplierProductAccountGroupRow = {
      ...draft,
      id: `spag-new-${idCounter.current}`,
    };
    setRows((current) => [...current, newRow]);
    setDraft(createEmptySupplierProductAccountGroupDraft());
    setDraftError(null);
    message.success("Supplier/product account group added.");
  };

  const startEdit = (row: SupplierProductAccountGroupRow) => {
    const { id, ...values } = row;
    setEditingId(id);
    setEditDraft(values);
    setEditError(null);
  };

  const changeEdit = <Key extends keyof SupplierProductAccountGroupDraft>(
    key: Key,
    value: SupplierProductAccountGroupDraft[Key],
  ) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    setEditError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (!hasAllSelections(editDraft)) {
      setEditError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    setRows((current) =>
      current.map((row) => (row.id === editingId ? { ...editDraft, id: editingId } : row)),
    );
    setEditingId(null);
    setEditDraft(createEmptySupplierProductAccountGroupDraft());
    setEditError(null);
    message.success("Supplier/product account group updated.");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(createEmptySupplierProductAccountGroupDraft());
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
    if (editingId === id) cancelEdit();
    setPendingDeleteId(null);
    message.success("Supplier/product account group deleted.");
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

export type SupplierProductAccountGroupState = ReturnType<typeof useSupplierProductAccountGroup>;

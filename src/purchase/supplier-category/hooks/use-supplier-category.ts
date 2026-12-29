import { useMemo, useRef, useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import {
  createEmptySupplierCategoryDraft,
  createInitialSupplierCategories,
} from "@/purchase/supplier-category/data/supplier-category-mock-data";
import type {
  SupplierCategoryDraft,
  SupplierCategoryRow,
  SupplierCategorySort,
  SupplierCategorySortKey,
} from "@/purchase/supplier-category/types/supplier-category.types";

export const SUPPLIER_CATEGORY_PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_SUPPLIER_CATEGORY_PAGE_SIZE = 10;
const REQUIRED_MESSAGE = "Category and Description are required.";

function matchesCategoryFilter(row: SupplierCategoryRow, filterText: string) {
  const term = filterText.trim().toLocaleLowerCase();
  return !term || row.category.toLocaleLowerCase().includes(term);
}

function compareRows(
  first: SupplierCategoryRow,
  second: SupplierCategoryRow,
  sort: SupplierCategorySort,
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

export function useSupplierCategory() {
  const message = useAppMessage();
  const [rows, setRows] = useState<SupplierCategoryRow[]>(createInitialSupplierCategories);
  const [filterText, setFilterTextState] = useState("");
  const [sort, setSort] = useState<SupplierCategorySort>({
    key: "category",
    direction: "asc",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_SUPPLIER_CATEGORY_PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<SupplierCategoryDraft>(
    createEmptySupplierCategoryDraft,
  );
  const [draft, setDraft] = useState<SupplierCategoryDraft>(createEmptySupplierCategoryDraft);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const idCounter = useRef(0);

  const filteredRows = useMemo(
    () => rows.filter((row) => matchesCategoryFilter(row, filterText)),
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

  const toggleSort = (key: SupplierCategorySortKey) => {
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

  const changeDraft = <Key extends keyof SupplierCategoryDraft>(
    key: Key,
    value: SupplierCategoryDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === "category" || key === "description") setDraftError(null);
  };

  const addRow = () => {
    if (draft.category.trim() === "" || draft.description.trim() === "") {
      setDraftError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    idCounter.current += 1;
    const newRow: SupplierCategoryRow = {
      category: draft.category.trim(),
      description: draft.description.trim(),
      id: `scg-new-${idCounter.current}`,
    };
    setRows((current) => [...current, newRow]);
    setDraft(createEmptySupplierCategoryDraft());
    setDraftError(null);
    message.success("Supplier category added.");
  };

  const startEdit = (row: SupplierCategoryRow) => {
    const { id, ...values } = row;
    setEditingId(id);
    setEditDraft(values);
    setEditError(null);
  };

  const changeEdit = <Key extends keyof SupplierCategoryDraft>(
    key: Key,
    value: SupplierCategoryDraft[Key],
  ) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    if (key === "category" || key === "description") setEditError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (editDraft.category.trim() === "" || editDraft.description.trim() === "") {
      setEditError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    setRows((current) =>
      current.map((row) =>
        row.id === editingId
          ? {
              category: editDraft.category.trim(),
              description: editDraft.description.trim(),
              id: editingId,
            }
          : row,
      ),
    );
    setEditingId(null);
    setEditDraft(createEmptySupplierCategoryDraft());
    setEditError(null);
    message.success("Supplier category updated.");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(createEmptySupplierCategoryDraft());
    setEditError(null);
  };

  const requestDelete = (id: string) => setPendingDeleteId(id);
  const cancelDelete = () => setPendingDeleteId(null);

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    const remainingRows = rows.filter((row) => row.id !== id);
    const remainingFilteredRows = remainingRows.filter((row) =>
      matchesCategoryFilter(row, filterText),
    );
    const remainingPages = Math.max(1, Math.ceil(remainingFilteredRows.length / pageSize));

    setRows(remainingRows);
    setPage((current) => Math.min(current, remainingPages));
    if (editingId === id) cancelEdit();
    setPendingDeleteId(null);
    message.success("Supplier category deleted.");
  };

  const pendingDeleteRow = rows.find((row) => row.id === pendingDeleteId) ?? null;

  return {
    rows: pagedRows,
    totalRows,
    totalPages,
    page: currentPage,
    pageSize,
    sort,
    filterText,
    isFiltered: filterText.trim() !== "",
    setFilterText,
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

export type SupplierCategoryState = ReturnType<typeof useSupplierCategory>;

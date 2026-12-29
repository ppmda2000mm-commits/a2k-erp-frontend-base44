import { useMemo, useRef, useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import {
  createEmptyUnitOfMeasureDraft,
  createInitialUnitOfMeasures,
} from "@/purchase/unit-of-measure/data/unit-of-measure-mock-data";
import type {
  UnitOfMeasureDraft,
  UnitOfMeasureRow,
  UnitOfMeasureSort,
  UnitOfMeasureSortKey,
} from "@/purchase/unit-of-measure/types/unit-of-measure.types";

export const UNIT_OF_MEASURE_PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_UNIT_OF_MEASURE_PAGE_SIZE = 10;
const REQUIRED_MESSAGE = "Code and Description are required.";

function compareRows(
  first: UnitOfMeasureRow,
  second: UnitOfMeasureRow,
  sort: UnitOfMeasureSort,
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

export function useUnitOfMeasure() {
  const message = useAppMessage();
  const [rows, setRows] = useState<UnitOfMeasureRow[]>(createInitialUnitOfMeasures);
  const [sort, setSort] = useState<UnitOfMeasureSort>({
    key: "code",
    direction: "asc",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_UNIT_OF_MEASURE_PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<UnitOfMeasureDraft>(createEmptyUnitOfMeasureDraft);
  const [draft, setDraft] = useState<UnitOfMeasureDraft>(createEmptyUnitOfMeasureDraft);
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

  const toggleSort = (key: UnitOfMeasureSortKey) => {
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

  const changeDraft = <Key extends keyof UnitOfMeasureDraft>(
    key: Key,
    value: UnitOfMeasureDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setDraftError(null);
  };

  const addRow = () => {
    if (draft.code.trim() === "" || draft.description.trim() === "") {
      setDraftError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    idCounter.current += 1;
    const newRow: UnitOfMeasureRow = {
      code: draft.code.trim(),
      description: draft.description.trim(),
      remarks: draft.remarks.trim(),
      peppolCode: draft.peppolCode.trim(),
      id: `uom-new-${idCounter.current}`,
    };
    setRows((current) => [...current, newRow]);
    setDraft(createEmptyUnitOfMeasureDraft());
    setDraftError(null);
    message.success("Unit of measure added.");
  };

  const startEdit = (row: UnitOfMeasureRow) => {
    const { id, ...values } = row;
    setEditingId(id);
    setEditDraft(values);
    setEditError(null);
  };

  const changeEdit = <Key extends keyof UnitOfMeasureDraft>(
    key: Key,
    value: UnitOfMeasureDraft[Key],
  ) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    setEditError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (editDraft.code.trim() === "" || editDraft.description.trim() === "") {
      setEditError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    setRows((current) =>
      current.map((row) =>
        row.id === editingId
          ? {
              code: editDraft.code.trim(),
              description: editDraft.description.trim(),
              remarks: editDraft.remarks.trim(),
              peppolCode: editDraft.peppolCode.trim(),
              id: editingId,
            }
          : row,
      ),
    );
    setEditingId(null);
    setEditDraft(createEmptyUnitOfMeasureDraft());
    setEditError(null);
    message.success("Unit of measure updated.");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(createEmptyUnitOfMeasureDraft());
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
    message.success("Unit of measure deleted.");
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

export type UnitOfMeasureState = ReturnType<typeof useUnitOfMeasure>;

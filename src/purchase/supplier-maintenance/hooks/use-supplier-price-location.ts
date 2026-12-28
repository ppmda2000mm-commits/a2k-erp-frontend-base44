import { useRef, useState } from "react";

import { createEmptyLocationEntry } from "@/purchase/supplier-maintenance/data/price-location-mock-data";
import {
  MOCK_PRODUCTS,
  type MockProduct,
} from "@/purchase/supplier-maintenance/data/price-location-options";
import type {
  SupplierGroupPrice,
  SupplierLocationEntry,
  SupplierPriceLocation,
  SupplierProductPrice,
} from "@/purchase/supplier-maintenance/types/price-location.types";

/**
 * Holds the Price & Location tab state above the tab panel so switching tabs
 * preserves locations, pricing rows and the in-progress location draft.
 */
export function useSupplierPriceLocation(initial: SupplierPriceLocation) {
  const [locations, setLocations] = useState<SupplierLocationEntry[]>(initial.locations);
  const [products, setProducts] = useState<SupplierProductPrice[]>(initial.products);
  const [groupPricing, setGroupPricing] = useState<SupplierGroupPrice[]>(initial.groupPricing);
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [locationDraft, setLocationDraft] = useState<SupplierLocationEntry>(() =>
    createEmptyLocationEntry(),
  );
  const [locationError, setLocationError] = useState<string | null>(null);
  const idCounter = useRef(0);

  const nextId = (prefix: string) => {
    idCounter.current += 1;
    return `${prefix}-new-${idCounter.current}`;
  };

  const changeLocationDraft = <Key extends keyof SupplierLocationEntry>(
    key: Key,
    value: SupplierLocationEntry[Key],
  ) => {
    setLocationDraft((current) => ({ ...current, [key]: value }));
    if (key === "location") setLocationError(null);
  };

  const startNewLocation = () => {
    setEditingLocationId(null);
    setLocationDraft(createEmptyLocationEntry());
    setLocationError(null);
  };

  const editLocation = (location: SupplierLocationEntry) => {
    setEditingLocationId(location.id);
    setLocationDraft({ ...location });
    setLocationError(null);
  };

  const saveLocation = () => {
    if (!locationDraft.location) {
      setLocationError("Select a location before saving.");
      return;
    }

    const clearedDefaults = locationDraft.isDefault
      ? locations.map((location) => ({ ...location, isDefault: false }))
      : locations;

    if (editingLocationId) {
      setLocations(
        clearedDefaults.map((location) =>
          location.id === editingLocationId
            ? { ...locationDraft, id: editingLocationId }
            : location,
        ),
      );
    } else {
      const id = nextId("loc");
      setLocations([...clearedDefaults, { ...locationDraft, id }]);
    }

    setEditingLocationId(null);
    setLocationDraft(createEmptyLocationEntry());
    setLocationError(null);
  };

  const removeLocation = (id: string) => {
    setLocations((current) => current.filter((location) => location.id !== id));
    if (editingLocationId === id) startNewLocation();
  };

  const addProduct = (product: MockProduct) => {
    if (products.some((row) => row.productCode === product.code)) return;
    const id = nextId("prod");
    setProducts((current) => [
      ...current,
      {
        id,
        productCode: product.code,
        actionCode: product.actionCode,
        subCode: product.subCode,
        aliasCode: product.aliasCode,
        productName: product.name,
        currency: product.defaultCurrency,
        uom: product.defaultUom,
        purchasePrice: "",
        lastPurchasePrice: "",
        dealerPrice: "",
        retailPrice: "",
        listPrice: "",
        promoPrice: "",
      },
    ]);
  };

  const removeProduct = (id: string) => {
    setProducts((current) => current.filter((row) => row.id !== id));
  };

  const updateProduct = (
    id: string,
    key: keyof SupplierProductPrice,
    value: string,
  ) => {
    setProducts((current) =>
      current.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    );
  };

  const changeProductSubCode = (id: string, subCode: string) => {
    const product = MOCK_PRODUCTS.find((item) => item.subCode === subCode);
    setProducts((current) =>
      current.map((row) =>
        row.id === id
          ? {
              ...row,
              subCode,
              ...(product
                ? {
                    productCode: product.code,
                    aliasCode: product.aliasCode,
                    productName: product.name,
                  }
                : {}),
            }
          : row,
      ),
    );
  };

  const addGroupPrice = () => {
    const id = nextId("grp");
    setGroupPricing((current) => [
      ...current,
      { id, groupCode: "", currency: "", purchasePrice: "", lastPurchasePrice: "" },
    ]);
  };

  const updateGroupPrice = (id: string, key: keyof SupplierGroupPrice, value: string) => {
    setGroupPricing((current) =>
      current.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    );
  };

  const removeGroupPrice = (id: string) => {
    setGroupPricing((current) => current.filter((row) => row.id !== id));
  };

  return {
    locations,
    locationDraft,
    editingLocationId,
    locationError,
    changeLocationDraft,
    startNewLocation,
    editLocation,
    saveLocation,
    removeLocation,
    products,
    addProduct,
    removeProduct,
    updateProduct,
    changeProductSubCode,
    groupPricing,
    addGroupPrice,
    updateGroupPrice,
    removeGroupPrice,
  };
}

export type SupplierPriceLocationState = ReturnType<typeof useSupplierPriceLocation>;

import { useSyncExternalStore } from "react";
import type { DemoSession } from "./demoSession";
import {
  addSavedProperty,
  deleteSavedProperty,
  fetchSavedPropertyIds,
} from "../services/savedPropertiesApi";

let currentSavedPropertyIds: number[] = [];

const notifySavedPropertiesChange = () => {
  window.dispatchEvent(new Event("rentgm-saved-properties-change"));
};

export const initializeSavedProperties = async (
  session: DemoSession | null,
): Promise<void> => {
  currentSavedPropertyIds = session?.role === "customer"
    ? await fetchSavedPropertyIds()
    : [];
  notifySavedPropertiesChange();
};

export const clearSavedProperties = (): void => {
  currentSavedPropertyIds = [];
  notifySavedPropertiesChange();
};

export const getSavedPropertyIdsSnapshot = (): number[] => currentSavedPropertyIds;

export const subscribeToSavedProperties = (listener: () => void) => {
  window.addEventListener("rentgm-saved-properties-change", listener);
  return () => window.removeEventListener("rentgm-saved-properties-change", listener);
};

export const toggleSavedProperty = async (propertyId: number): Promise<void> => {
  const isSaved = currentSavedPropertyIds.includes(propertyId);
  if (isSaved) {
    await deleteSavedProperty(propertyId);
    currentSavedPropertyIds = currentSavedPropertyIds.filter((id) => id !== propertyId);
  } else {
    await addSavedProperty(propertyId);
    currentSavedPropertyIds = [...currentSavedPropertyIds, propertyId];
  }
  notifySavedPropertiesChange();
};

export const useSavedProperties = (): number[] =>
  useSyncExternalStore(
    subscribeToSavedProperties,
    getSavedPropertyIdsSnapshot,
    getSavedPropertyIdsSnapshot,
  );

import { useSyncExternalStore } from "react";
import type { DemoSession } from "./demoSession";
import {
  changeViewingStatus as changeViewingStatusApi,
  createViewing,
  fetchViewings,
  type ViewingRequest,
  type ViewingStatus,
} from "../services/viewingsApi";

let currentViewings: ViewingRequest[] = [];

const notifyViewingsChanged = () => {
  window.dispatchEvent(new Event("rentgm-viewings-change"));
};

export const initializeViewings = async (session: DemoSession | null): Promise<void> => {
  currentViewings = session && session.role !== "admin" ? await fetchViewings() : [];
  notifyViewingsChanged();
};

export const clearViewings = (): void => {
  currentViewings = [];
  notifyViewingsChanged();
};

export const getViewingsSnapshot = (): ViewingRequest[] => currentViewings;

export const subscribeToViewings = (listener: () => void) => {
  window.addEventListener("rentgm-viewings-change", listener);
  return () => window.removeEventListener("rentgm-viewings-change", listener);
};

export const createViewingRequest = async (
  propertyId: number,
  date: string,
  time: string,
  message: string,
): Promise<void> => {
  const viewing = await createViewing(propertyId, date, time, message);
  currentViewings = [viewing, ...currentViewings];
  notifyViewingsChanged();
};

export const updateViewingRequest = async (
  id: string,
  status: Exclude<ViewingStatus, "Pending">,
): Promise<void> => {
  const updatedViewing = await changeViewingStatusApi(id, status);
  currentViewings = currentViewings.map((viewing) =>
    viewing.id === id ? updatedViewing : viewing
  );
  notifyViewingsChanged();
};

export const useViewings = (): ViewingRequest[] =>
  useSyncExternalStore(subscribeToViewings, getViewingsSnapshot, getViewingsSnapshot);

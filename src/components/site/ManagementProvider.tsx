import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { initialManagementState, type ManagementState } from "@/lib/management-demo";
const ManagementContext = createContext<{
  state: ManagementState;
  change: (fn: (state: ManagementState) => ManagementState) => void;
  ready: boolean;
} | null>(null);
export function ManagementProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialManagementState);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <ManagementContext.Provider value={{ state, change: setState, ready }}>
      {children}
    </ManagementContext.Provider>
  );
}
export function useManagement() {
  const value = useContext(ManagementContext);
  if (!value) throw new Error("Management preview is unavailable.");
  return value;
}

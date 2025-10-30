// Store för app state (React Context API)
"use client";

import { useContext } from "react";
import { AppContext } from "./app-context";

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppStore must be used within AppProvider");
  }
  return context;
}

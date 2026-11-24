import { createContext, useContext } from "react";
import type { User } from "@/api/auth.ts";
import type { AuthModal, PendingAction } from "./constants.ts";

export interface AuthContextType {
  currentUser: User | null;
  isLoggedIn: boolean;
  authModal: AuthModal;
  pendingAction: PendingAction;
  openLogin: (action?: PendingAction) => void;
  openRegister: (action?: PendingAction) => void;
  closeAuthModal: () => void;
  setPendingAction: (action: PendingAction) => void;
  logout: () => Promise<void>;
  handleLoginSuccess: (user: User) => void;
  handleRegisterSuccess: (user: User) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}


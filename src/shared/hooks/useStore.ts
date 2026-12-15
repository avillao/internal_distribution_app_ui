import { create } from 'zustand';

// idle: session not requested yet (e.g. after a reload); loading: /auth/me in flight; ready: roles loaded; error: no valid session.
export type SessionStatus = "idle" | "loading" | "ready" | "error";

interface StoreState {
    username?: string;
    name?: string;
    email?: string;
    isAuthenticated: boolean;
    roles: string[];
    sessionStatus: SessionStatus;
    setUserData: (name: string, username: string, email: string) => void;
    setIsAuthenticated: (value: boolean) => void;
    setRoles: (value: string[]) => void;
    setSessionStatus: (value: SessionStatus) => void;
}

const useStore = create<StoreState>((set) => ({
    isAuthenticated: false,
    roles: [],
    sessionStatus: "idle",
    username: undefined,
    name: undefined,
    email: undefined,
    setUserData: (name: string, username: string, email: string) => set(()=>({
        username,
        name, 
        email
    })),
    setIsAuthenticated: (value: boolean) => set(()=>({isAuthenticated: value})),
    setRoles: (values: string[]) => set(()=>({roles: values})),
    setSessionStatus: (value: SessionStatus) => set(()=>({sessionStatus: value})),
}))

export default useStore;

import { AuthService } from "@/features/auth/services/authService";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import useStore from "@/shared/hooks/useStore";

const authService = AuthService.prototype.getInstance();

export interface IUseAuth {
    isLoading: boolean,
    login: (username: string, password: string, navigateTo: string) => Promise<void>,
    logout: ()=> Promise<void>;
    me: ()=>Promise<void>
    error?: string;
}

export default function useAuth(): IUseAuth {
    const setIsAuthenticated = useStore((state) => state.setIsAuthenticated );
    const setRoles = useStore((state) => state.setRoles);
    const setUserData = useStore((state) => state.setUserData);
    const setSessionStatus = useStore((state) => state.setSessionStatus);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | undefined>(undefined)
    const router = useRouter();
    
    const login = async (username: string, password: string, navigateTo: string) => {
        setError(undefined);
        clearSession();

        try{
            setIsLoading(true);
            await authService.login(username, password);
            setIsAuthenticated(true);
            router?.push(navigateTo);
        } catch(err){
            let msg: string;
            if(err instanceof AxiosError){
                msg = err.response?.data?.message ?? "No se pudo iniciar sesión";
            }else if(err instanceof Error){
                msg = err?.message;
            }else{
                msg = "ERROR";
            }

            setError(msg);
            
        } finally{
            setIsLoading(false);
        }
    };

    const clearSession = () => {
        setIsAuthenticated(false);
        setRoles([]);
        setSessionStatus("idle");
    };

    const logout = async () => {
        setIsLoading(true);
        try {
            await authService.logout();
        } catch {
        } finally {
            clearSession();
            setIsLoading(false);
            router.replace("/login");
        }
    };

    // Loads the session from /auth/me. Called by AuthHydrator on every full page load, since the store lives in memory.
    const me = async () => {
        if (useStore.getState().sessionStatus === "loading") return;
        setIsLoading(true);
        setSessionStatus("loading");
        try {
            const user = await authService.me();
            setUserData(user.name, user.username, user.email);
            setRoles(user.roles ?? []);
            setIsAuthenticated(true);
            setSessionStatus("ready");
        } catch {
            setIsAuthenticated(false);
            setRoles([]);
            setSessionStatus("error");
        } finally {
            setIsLoading(false);
        }
    }

   return {
    isLoading,
    login,
    logout,
    error,
    me
   }

}

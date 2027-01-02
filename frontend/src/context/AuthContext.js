import { createContext, useContext, useEffect, useState } from "react";
import { apiUrl } from "../config/api";


export const AuthContext = createContext();
// eslint-disable-next-line
export const useAuthContext = ()=>{
    return useContext(AuthContext);
}

export const AuthContextProvider = ({children})=>{
    const [authUser, setAuthUser] = useState(JSON.parse(localStorage.getItem("chat-user")) || null)
    useEffect(() => {
        const syncCurrentUser = async () => {
            try {
                const res = await fetch(apiUrl("/api/auth/me"), {
                    credentials: "include",
                });
                if (res.status === 401 || res.status === 404) {
                    localStorage.removeItem("chat-user");
                    setAuthUser(null);
                    return;
                }
                if (!res.ok) return;
                const data = await res.json();
                localStorage.setItem("chat-user", JSON.stringify(data));
                setAuthUser(data);
            } catch {
                return;
            }
        };
        syncCurrentUser();
    }, []);
    return <AuthContext.Provider value={{authUser, setAuthUser}}>{children}</AuthContext.Provider>
}
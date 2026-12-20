import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { apiRequest } from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);


    // Check existing login when application loads
    useEffect(() => {

        const verifyUser = async () => {

            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const data = await apiRequest("/auth/me");

                setUser(data.user);

            } catch (error) {
                localStorage.removeItem("token");
                setUser(null);

            } finally {
                setLoading(false);
            }
        };

        verifyUser();

    }, []);


    // Register Function
    const register = async (name, email, password) => {

        const data = await apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        localStorage.setItem("token", data.token);
        setUser(data.user);

        return data;
    };


    // Login Function
    const login = async (email, password) => {

        const data = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({
                email,
                password
            })
        });

        localStorage.setItem("token", data.token);
        setUser(data.user);

        return data;
    };


    // Logout Function
    const logout = () => {

        localStorage.removeItem("token");
        setUser(null);

    };


    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                register,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};


// Custom Hook
export const useAuth = () => {
    return useContext(AuthContext);
};
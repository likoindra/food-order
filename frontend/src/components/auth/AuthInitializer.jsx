import { useEffect } from "react";
import { useDispatch } from "react-redux";
import {
  clearCredentials,
  setInitializing,
} from "../../features/auth/authSlice";
import { refreshSession } from "../../services/api";

const AuthInitializer = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await refreshSession();
      } catch (error) {
        dispatch(clearCredentials());
      } finally {
        dispatch(setInitializing(false));
      }
    };

    initializeAuth();
  }, [dispatch]);

  return children;
};

export default AuthInitializer;

import { Navigate, useLocation } from "react-router-dom";
import { useClientAuthStore } from "../../store/clientAuthStore";

function ProtectedClientRoute({ children }) {
  const location = useLocation();
  const token = useClientAuthStore((s) => s.token);
  const isAuthenticated = useClientAuthStore((s) => s.isAuthenticated);

  if (!token || !isAuthenticated()) {
    return (
      <Navigate
        to="/client/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return children;
}

export default ProtectedClientRoute;

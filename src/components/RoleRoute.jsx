import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router";

export default function RoleRoute(props) {
  const { allow, children } = props;
  const { user } = useAuth();
  const allowed = Array.isArray(allow) ? allow : [allow];

  if (!user || !allowed.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return children;
}

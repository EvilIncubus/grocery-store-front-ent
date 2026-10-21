import { Navigate, Outlet } from "react-router-dom";
import { Center, Loader } from "@mantine/core";
import type { Role } from "@/types";
import { useAuth } from "./AuthContext";
import { roleHome } from "./roleHome";

/** Gate for a role-restricted area. Wrong-role users bounce to their own home. */
export function RoleRoute({ allow }: { allow: Role[] }) {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <Center h="100vh">
        <Loader />
      </Center>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!allow.includes(user.role)) return <Navigate to={roleHome(user.role)} replace />;
  return <Outlet />;
}

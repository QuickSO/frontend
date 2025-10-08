import { useState, useEffect } from "react";
import { useSelector } from "react-redux";

const ScopesGuard = ({ permissionIds, children }) => {
  const { user } = useSelector((state) => state?.auth);
  const [permissions, setPermissions] = useState([]);
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    let newPermissions = [];
    let validPermissions = 0;

    user?.app_roles?.forEach((userRole) => {
      userRole?.permissions?.forEach((permission) => {
        newPermissions?.push(permission);

        permissionIds?.forEach((permissionId) => {
          if (permission?.includes(permissionId?.toUpperCase())) {
            validPermissions += 1;
          }
        });
      });
    });

    if (newPermissions?.join(",") !== permissions.join(",")) {
      setPermissions(newPermissions);

      if (validPermissions > 0) {
        setHasPermission(true);
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (hasPermission) {
    return children;
  }

  return null;
};

export default ScopesGuard;

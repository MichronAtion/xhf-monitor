import { resolveActiveMenu } from "@/navigation/activeMenu";
import { menuItems, type AppMenuItem } from "@/navigation/menu";
import type { MenuProps } from "antd";
import { Menu } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type RouteLocationState = {
  from?: string;
};

function hasPermission(
  required: string[] | undefined,
  userPermissions: Set<string>,
) {
  if (!required || required.length === 0) return true;
  return required.some((code) => userPermissions.has(code));
}

function filterMenusBtPermission(
  menus: AppMenuItem[],
  userPermissions: Set<string>,
): AppMenuItem[] {
  return menus
    .filter((menu) => hasPermission(menu.permissionCodes, userPermissions))
    .map((item) => {
      const children = item.children?.filter((child) =>
        hasPermission(child.permissionCodes, userPermissions),
      );
      return {
        ...item,
        children,
      };
    })
    .filter((item) => !item.children || item.children?.length > 0);
}

export default function AppSider() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;

  const userPermissions = useMemo(
    () =>
      new Set([
        "dashboard:view",
        "alerts:view",
        "http-health-check:view",
        "http:task:list",
        "http:task:create",
        "frontend-error-report:view",
        "frontend:error:js",
        "frontend:error:resource",
        "frontend:error:promise",
        "performance-monitor:view",
        "performance:page:stuck",
        "performance:page:load-time",
        "performance:page:performance-metrics",
      ]),
    [],
  );

  const items: MenuProps["items"] = useMemo(() => {
    const visibleMenus = filterMenusBtPermission(menuItems, userPermissions);
    return visibleMenus.map((item: AppMenuItem) => ({
      key: item.path,
      label: item.label,
      icon: item.icon,
      children: item.children?.map((child: AppMenuItem) => ({
        key: child.path,
        label: child.label,
        icon: child.icon,
      })),
    }));
  }, [userPermissions]);

  const fromPath = (location.state as RouteLocationState | null)?.from;
  const { selectedKey, openKeys: routeOpenKeys } = useMemo(
    () => resolveActiveMenu(pathname, fromPath),
    [pathname, fromPath],
  );
  const [openKeys, setOpenKeys] = useState(routeOpenKeys);

  useEffect(() => {
    setOpenKeys(routeOpenKeys);
  }, [routeOpenKeys]);

  return (
    <Menu
      mode="inline"
      items={items}
      selectedKeys={[selectedKey]}
      openKeys={openKeys}
      onOpenChange={setOpenKeys}
      onClick={({ key }) => navigate(key)}
    />
  );
}

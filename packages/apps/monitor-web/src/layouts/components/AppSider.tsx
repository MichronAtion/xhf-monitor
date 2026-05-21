import { menuItems, type AppMenuItem } from "@/navigation/menu";
import type { MenuProps } from "antd";
import { Menu } from "antd";
import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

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
  const { pathname } = useLocation();

  const userPermissions = useMemo(
    () =>
      new Set([
        "dashboard:view",
        "alerts:view",
        "http-health-check:view",
        "http:task:list",
        "http:task:create",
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

  const defaultOpenKeys = useMemo(() => {
    const parent = menuItems.find(m => m.children?.some(c => pathname.startsWith(c.path)));
    return parent ? [parent.path] : [];
  }, [pathname]);
  return <Menu mode="inline" items={items} selectedKeys={[pathname]} defaultOpenKeys={defaultOpenKeys} onClick={({key}) => navigate(key)} />;
}

import { startTransition, useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import PeopleIcon from "@mui/icons-material/People";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import AssignmentIcon from "@mui/icons-material/Assignment";
import LogoutIcon from "@mui/icons-material/Logout";
import LocalLibraryIcon from "@mui/icons-material/LocalLibrary";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { useAuthContext } from "../features/auth/hooks/useAuthContext";

const drawerWidth = 240;

const links = [
  { to: "/admin/dashboard", label: "Users", icon: <PeopleIcon /> },
  { to: "/admin/book_management", label: "Book Management", icon: <MenuBookIcon /> },
  { to: "/admin/book_issues", label: "Book Issues", icon: <AssignmentIcon /> },
];

const SideMenu = ({ onNavigate }) => {
  const { pathname } = useLocation();

  return (
    <Box sx={{ height: "100%", bgcolor: "#12343b", color: "white" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 2.5, height: 64 }}>
        <LocalLibraryIcon sx={{ color: "#a6e4e7" }} />
        <Box>
          <Typography sx={{ fontWeight: "bold", lineHeight: 1.2 }}>Admin Panel</Typography>
          <Typography variant="caption" sx={{ opacity: 0.7 }}>
            Public Library
          </Typography>
        </Box>
      </Box>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.12)" }} />

      <Box component="nav" aria-label="admin sections">
        <List sx={{ px: 1 }}>
          {links.map(({ to, label, icon }) => {
            const active = pathname === to;
            return (
              <ListItemButton
                key={to}
                component={Link}
                to={to}
                onClick={onNavigate}
                selected={active}
                aria-current={active ? "page" : undefined}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "rgba(166,228,231,0.22)" },
                }}
              >
                <ListItemIcon sx={{ color: active ? "#a6e4e7" : "inherit", minWidth: 40 }}>
                  {icon}
                </ListItemIcon>
                <ListItemText primary={label} />
              </ListItemButton>
            );
          })}
        </List>
      </Box>
    </Box>
  );
};

const AdminLayout = () => {
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    navigate("/");
    startTransition(logout);
  };

  const section = links.find((link) => link.to === pathname)?.label ?? "Dashboard";
  const name = user?.username || user?.email || "Admin";
  const paper = { "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box", border: 0 } };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Box sx={{ width: { md: drawerWidth }, flexShrink: 0 }}>
        {/* phones: slides out from the menu button */}
        <Drawer
          variant="temporary"
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          sx={{ display: { xs: "block", md: "none" }, ...paper }}
        >
          <SideMenu onNavigate={() => setMenuOpen(false)} />
        </Drawer>
        <Drawer variant="permanent" open sx={{ display: { xs: "none", md: "block" }, ...paper }}>
          <SideMenu />
        </Drawer>
      </Box>

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <AppBar
          position="sticky"
          color="inherit"
          elevation={0}
          sx={{ borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Toolbar sx={{ gap: 1.5 }}>
            <IconButton
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
              sx={{ display: { md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography sx={{ fontWeight: 600, flexGrow: 1 }} noWrap>
              {section}
            </Typography>
            <Avatar sx={{ width: 34, height: 34, bgcolor: "#12343b" }}>
              {name[0].toUpperCase()}
            </Avatar>
            <Typography variant="body2" sx={{ display: { xs: "none", sm: "block" } }}>
              {name}
            </Typography>
            <Button
              onClick={handleLogout}
              variant="outlined"
              color="warning"
              size="small"
              startIcon={<LogoutIcon />}
            >
              Logout
            </Button>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ p: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AdminLayout;

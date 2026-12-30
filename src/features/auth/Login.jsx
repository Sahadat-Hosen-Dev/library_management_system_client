import { Typography } from "@mui/material";
import { Link } from "react-router";
import AuthLayout from "./components/AuthLayout";
import LoginFormField from "./components/LoginFormField";

export const Login = () => {
  return (
    <AuthLayout heading="Welcome back" text="Log in to borrow books and see your issued list.">
      <LoginFormField />
      <Typography sx={{ mt: 2 }}>
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </Typography>
    </AuthLayout>
  );
};

Login.displayName = "Login";

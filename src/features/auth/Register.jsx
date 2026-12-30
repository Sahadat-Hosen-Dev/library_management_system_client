import { Typography } from "@mui/material";
import { Link } from "react-router";
import AuthLayout from "./components/AuthLayout";
import RegisterFormField from "./components/RegisterFormField";

export const Register = () => {
  return (
    <AuthLayout heading="Join our library" text="Create a free account and start borrowing.">
      <RegisterFormField />
      <Typography sx={{ mt: 2 }}>
        Already have an account? <Link to="/login">Login</Link>
      </Typography>
    </AuthLayout>
  );
};

Register.displayName = "Register";

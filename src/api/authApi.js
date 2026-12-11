import axios from "axios";
import api from "./axios";

const registerUser = async ({ username, email, password }) => {
  try {
    const { data } = await api.post(`/auth/register`, {
      username,
      email,
      password,
    });

    return data.data.access_token;
  } catch (error) {
    console.error("Register Error:", error?.response?.data || error.message);
    throw error.response?.data?.message || "Registration failed";
  }

  // return data.access_token
};

const loginUser = async ({ email, password }) => {
  try {
    const { data } = await api.post(`/auth/login`, {
      email,
      password,
    });

    return data.data.access_token;
  } catch (error) {
    console.error("Login error", error?.response?.data || error.message);
    throw error.response?.data?.message || "Login Failed";
  }
};

export { registerUser, loginUser };

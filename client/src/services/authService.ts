
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "customer" | "seller" | "admin";
}

interface AuthResponse {
  success: boolean;
  token: string;
  user: AuthUser;
}

export const registerUser = async (data: {
  name: string;
  email: string;
  password: string;
}) => {
  const response = await axios.post<AuthResponse>(
    `${API_URL}/auth/register`,
    data
  );

  return response.data;
};

export const loginUser = async (data: {
  email: string;
  password: string;
}) => {
  const response = await axios.post<AuthResponse>(
    `${API_URL}/auth/login`,
    data
  );

  return response.data;
};

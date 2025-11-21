export interface RegisterDto {
  username: string;
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  created_at: Date;
}

export interface SafeUser {
  id: number;
  username: string;
  email: string;
  created_at: Date;
}

export interface AuthResponse {
  user: SafeUser;
  token: string;
}



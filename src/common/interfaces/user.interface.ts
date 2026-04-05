export interface User {
  id: string; 
  login: string;
  password: string;
  role: 'admin' | 'editor' | 'viewer';
  createdAt: number; 
  updatedAt: number; 
}

export interface CreateUserDto {
  login: string;
  password: string;
  role?: 'admin' | 'editor' | 'viewer'; 
}

export interface UpdatePasswordDto {
  oldPassword: string;
  newPassword: string;
}

export interface UserResponse {
  id: string;
  login: string;
  role: 'admin' | 'editor' | 'viewer';
  createdAt: number;
  updatedAt: number;
}

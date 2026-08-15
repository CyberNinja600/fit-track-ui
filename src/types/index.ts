export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  user_type: 'fittrack_user' | 'staff' | 'member';
  service_provider_id?: number;
  service_provider?: Pick<ServiceProvider, 'id' | 'name' | 'code' | 'is_diet_enabled' | 'is_billing_enabled'> | null;
  is_locked: boolean;
  roles: string[];
  created_at: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface ServiceProvider {
  id: number;
  name: string;
  code: string;
  type?: 'fittrack_admin' | 'regular';
  location?: string;
  description?: string;
  is_diet_enabled: boolean;
  is_billing_enabled: boolean;
}

export interface Trainer {
  id: number;
  name: string;
}

export interface Member extends User {
  trainers: { id: string; name: string; is_primary: boolean }[];
}

export interface RoleTemplate {
  id: number;
  name: string;
  roles: string[];
  service_provider_id: number;
}

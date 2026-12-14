export type Role = 'Admin' | 'User';

export interface ILoginData {
  email: string;
  password: string;
}

export interface IRegisterData {
  name: string;
  email: string;
  password: string;
}

export interface ILoginRes {
  token: string;
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface IDecodedToken {
  id: string;
  name: string;
  role: Role;
  exp: number;
}

export interface ISavedAddress {
  _id: string;
  label: string;
  address: string;
  phone: string;
  isDefault: boolean;
}

export interface IProfile {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  addresses?: ISavedAddress[];
}

export interface IProfileRes {
  status: string;
  data: { user: IProfile };
}

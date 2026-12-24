import axios from 'axios';

import { API_BASE_URL, apiClient } from '../../../lib/api/client';
import type {
  LoginInput,
  LoginResponse,
  RefreshTokenResponse,
  RegisterInput,
  UserProfile,
} from '../types';

export async function loginRequest(
  payload: LoginInput,
): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>(
    '/auth/login/',
    payload,
  );
  return data;
}

export async function registerRequest(
  payload: RegisterInput,
): Promise<UserProfile> {
  const { data } = await apiClient.post<UserProfile>(
    '/auth/register/',
    payload,
  );
  return data;
}

export async function refreshAccessTokenRequest(
  refresh: string,
): Promise<RefreshTokenResponse> {
  const { data } = await axios.post<RefreshTokenResponse>(
    `${API_BASE_URL}/auth/token/refresh/`,
    { refresh },
    {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      timeout: 15000,
    },
  );
  return data;
}

export async function fetchCurrentUserRequest(): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>('/auth/me/');
  return data;
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import type {
  CreateUserRequest,
  PageResponse,
  User,
} from "@/types";

const USERS_KEY = ["users"] as const;

export function useUsers(page: number, size = 10) {
  return useQuery({
    queryKey: [...USERS_KEY, page, size],
    queryFn: async () => {
      const { data } = await apiClient.get<PageResponse<User>>("/users", {
        params: { page, size },
      });
      return data;
    },
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: USERS_KEY });
}

export function useCreateUser() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (body: CreateUserRequest) =>
      apiClient.post<User>("/users", body).then((r) => r.data),
    onSuccess: invalidate,
  });
}

export interface UpdateUserBody {
  firstName?: string;
  lastName?: string;
  phone?: string;
  role?: User["role"];
}

export function useUpdateUser() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateUserBody }) =>
      apiClient.patch<User>(`/users/${id}`, body).then((r) => r.data),
    onSuccess: invalidate,
  });
}

export function useSetUserStatus() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      apiClient.patch<User>(`/users/${id}/status`, { isActive }).then((r) => r.data),
    onSuccess: invalidate,
  });
}

export function useDeleteUser() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/users/${id}`).then(() => undefined),
    onSuccess: invalidate,
  });
}

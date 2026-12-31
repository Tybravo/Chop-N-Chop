import { adminApiClient } from "@/lib/api/adminApiClient";
import { AdminUser, InviteAdminPayload, InviteAdminResponse } from "@/types/admin";
import { formatApiError } from "@/lib/format-error";
import axios from "axios";

export const staffService = {
  async inviteAdmin(payload: InviteAdminPayload): Promise<InviteAdminResponse> {
    try {
      const response = await adminApiClient.post<InviteAdminResponse>("/api/v1/admin/staff/invite", {
        email: payload.email,
        phone: payload.phone,
        assignedBrand: payload.assignedBrand,
        role: payload.role,
      });
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        const errorData = error.response.data;
        const errorMsg = errorData?.message || errorData?.error || `Server responded with ${error.response.status} ${error.response.statusText}. Please check backend logs or CORS/CSRF.`;
        throw new Error(errorMsg);
      }
      throw new Error("An unexpected error occurred during invitation.");
    }
  },

  async getAdmins(role?: string): Promise<AdminUser[]> {
    try {
      const url = role ? `/api/v1/admin/staff?role=${encodeURIComponent(role)}` : "/api/v1/admin/staff";
      const response = await adminApiClient.get(url);
      return response.data;
    } catch (error) {
      throw new Error(formatApiError(error, "Failed to load admins."));
    }
  },

  async removeAdmin(id: string): Promise<{ success: boolean; message: string; data?: string }> {
    try {
      const response = await adminApiClient.delete(`/api/v1/admin/staff/${id}`);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        const errorData = error.response.data;
        const errorMsg = errorData?.message || errorData?.error || `Server responded with ${error.response.status}. Failed to remove admin.`;
        throw new Error(errorMsg);
      }
      throw new Error("An unexpected error occurred during admin removal.");
    }
  },

  async changeAdminStatus(id: string, status: string): Promise<{ success: boolean; message: string; data?: string }> {
    try {
      const response = await adminApiClient.patch(`/api/v1/admin/staff/${id}/status?status=${status}`);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        const errorData = error.response.data;
        const errorMsg = errorData?.message || errorData?.error || `Server responded with ${error.response.status}. Failed to change admin status.`;
        throw new Error(errorMsg);
      }
      throw new Error("An unexpected error occurred while changing status.");
    }
  }
};
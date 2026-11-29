import {Gender} from "../../auth/enum";

export interface PresignedUrlDto {
    fileName: string;
    contentType: string;
}

export interface UpdateProfileDto {
    userName?: string;
    phoneNumber?: string;
    gender?: Gender;
    bio?: string;
}

export interface UpdateSettingsDto {
    isPrivate: boolean;
}

export interface ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
}

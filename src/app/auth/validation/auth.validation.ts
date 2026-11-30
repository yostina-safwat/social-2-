import {z} from "zod";
import {Gender} from "../enum";

const email = z.string().trim().toLowerCase().email();
const password = z.string().min(6).max(100);
const code = z.string().trim().length(6);
const fcmToken = z.string().trim().min(10).max(4096);

export const registerSchema = z.object({
    userName: z.string().trim().min(2).max(20),
    email,
    password,
    phoneNumber: z.string().trim().min(6).max(20).optional(),
    gender: z.nativeEnum(Gender).optional(),
}).strict();

export const loginSchema = z.object({
    email,
    password: z.string().min(1),
    fcmToken: fcmToken.optional(),
}).strict();

export const sendOtpSchema = z.object({email}).strict();

export const verifyAccountSchema = z.object({email, code}).strict();

export const resetPasswordSchema = z.object({email, code, newPassword: password}).strict();

export const googleLoginSchema = z.object({
    idToken: z.string().min(1),
    fcmToken: fcmToken.optional(),
}).strict();

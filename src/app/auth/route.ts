import {Router} from "express";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";
import {AuthController} from "./controller/auth.controller";
import {validate} from "../../lib/validation/validate";
import {
    googleLoginSchema,
    loginSchema,
    registerSchema,
    resetPasswordSchema,
    sendOtpSchema,
    verifyAccountSchema
} from "./validation/auth.validation";

const authController = container.resolve<AuthController>(TOKENS.AuthController);

export const authRouter = Router();

authRouter.post('/register', validate({body: registerSchema}), authController.register);
authRouter.post('/verify-account', validate({body: verifyAccountSchema}), authController.verifyAccount);
authRouter.post('/login', validate({body: loginSchema}), authController.login);
authRouter.post('/send-otp', validate({body: sendOtpSchema}), authController.sendOtp);
authRouter.post('/reset-password', validate({body: resetPasswordSchema}), authController.resetPassword);
authRouter.post('/login-google', validate({body: googleLoginSchema}), authController.loginWithGoogle);
authRouter.post('/refresh-token', authController.refreshToken);

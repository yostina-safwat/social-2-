import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import {routes} from "./route";
import {env} from "./lib/config/env";
import {globalErrorHandler, notFoundHandler} from "./lib/error/error-handler";

export function createApp() {
    const app = express();

    app.disable('x-powered-by');
    if (env.corsOrigin) {
        app.use(cors({origin: env.corsOrigin.split(','), credentials: true}));
    }
    app.use(express.json({limit: '1mb'}));
    app.use(cookieParser());
    app.use('/api', routes);
    app.use(notFoundHandler);
    app.use(globalErrorHandler);

    return app;
}

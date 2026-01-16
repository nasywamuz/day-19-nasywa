import express from "express";
import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";

//import utils & db
import createLogger from "../src/utils/logger.js";
import prisma from "./db.js";
import createSecurity from "../src/utils/security.js";

//import middleware
import createAuthMiddleware from "../src/middleware/auth.js";
import createRbacMiddleware from "../src/middleware/rbac.js";

//import repo
import createUserRepository from "../src/repositories/user.repository.js";

//import services
import createUserService from "../src/services/user.service.js";

//import controller
import createUserController from "../src/controllers/user.controller.js";

//import routes
import createUserRoutes from "../src/routes/user.routes.js";

const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(express.urlencoded({extended: false}));
app.use(cookieParser());

const corsOptions = {
  origin: ["http://localhost:5173", "http://localhost:5173"], // Frontend URL
  credentials: true,
};
app.use(cors(corsOptions));

//utils
const logger = createLogger();
const security = createSecurity();
const authMiddleware = createAuthMiddleware({security});

//repo
const userRepo = createUserRepository({prisma});

//services
const userService = createUserService({
  userRepo,
  security
});

//controllers
const userController = createUserController({
  userService,
  logger
});

//routes
const userRouter = createUserRoutes({ 
  userController,
  authMiddleware,
  createRbacMiddleware
});

app.use("/api/users", userRouter);

//error handling
app.use((err, req, res, next) => {
  logger.error(err.stack);
  const status = err.message.includes("Forbidden") || err.message.includes("denied") ? 403 : 
                 err.message.includes("not found") ? 404 : 500;

  res.status(status).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
});

//start server
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });
}

export default app;

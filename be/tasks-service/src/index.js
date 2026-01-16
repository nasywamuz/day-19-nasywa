import express from "express";
import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";

//import utils & db
import createLogger from "../src/utils/logger.js";
import prisma from "./db.js";
import createSecurity from "../src/utils/security.js";
import redisClient from "../src/utils/redis.js";

//import middleware
import createAuthMiddleware from "../src/middleware/auth.js";
import createRbacMiddleware from "../src/middleware/rbac.js";

//import repo
import createTaskRepository from "../../tasks-service/src/repositories/task.repository.js";

//import services
import createTaskService from "../../tasks-service/src/services/task.service.js";

//import controller
import createTaskController from "../../tasks-service/src/controllers/task.controller.js";

//import routes
import createTaskRoutes from "../../tasks-service/src/routes/task.routes.js";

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
const taskRepo = createTaskRepository({prisma});

//services
const taskService = createTaskService({
  taskRepo,
  redisClient
});

//controllers
const taskController = createTaskController({
  taskService,
  logger
});

//routes
const taskRouter = createTaskRoutes({
  taskController,
  authMiddleware,
  createRbacMiddleware
});

app.use("/api/tasks", taskRouter);

//error handling
app.use((err, req, res, next) => {
  logger.error(err.stack);
  
  const status = err.message.includes("Forbidden") ? 403 : 
                 err.message.includes("not found") ? 404 : 500;

  res.status(status).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
});

//start server
app.listen(PORT, () => {
  logger.info(`Tasks Service running on port ${PORT}`);
});
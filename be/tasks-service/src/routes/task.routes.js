import express from 'express';
import checkData from '../middleware/checkData.js'
import { createTaskSchema, updateTaskSchema } from "../validation/task.schema.js";

export default function createTaskRoutes({ taskController, authMiddleware, createRbacMiddleware }) {
  const router = express.Router();
  router.use(authMiddleware);

  //GET
  router.get('/', createRbacMiddleware('SUPER_ADMIN', 'ADMIN', 'USER'), taskController.getAll);
  router.get('/:id', createRbacMiddleware('SUPER_ADMIN', 'ADMIN', 'USER'), taskController.getById);

  //POST
  router.post('/', createRbacMiddleware('SUPER_ADMIN', 'ADMIN', 'USER'), checkData(createTaskSchema), taskController.create);

  //PUT
  router.put('/:id', createRbacMiddleware('SUPER_ADMIN', 'ADMIN'), checkData(updateTaskSchema), taskController.update);

  //DELETE
  router.delete('/:id', createRbacMiddleware('SUPER_ADMIN'), taskController.delete);

  return router;
}
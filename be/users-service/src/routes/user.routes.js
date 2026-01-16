import express from 'express';
import checkData from '../middleware/checkData.js'
import { registerSchema, loginSchema, updateUserSchema } from "../validation/user.schema.js";

export default function createUserRoutes({ userController, authMiddleware, createRbacMiddleware }) {
  const router = express.Router();

  // public routes
  router.post('/register', checkData(registerSchema), userController.register); 
  router.post('/login', checkData(loginSchema), userController.login);
  router.post('/refresh', userController.refresh);

  router.use(authMiddleware)

  // GET all
  router.get('/', createRbacMiddleware('SUPER_ADMIN', 'ADMIN', 'USER'), userController.getAll); 

  // GET by ID
  router.get('/:id', createRbacMiddleware ('SUPER_ADMIN', 'ADMIN', 'USER'), userController.getById);

  // PUT
  router.put('/:id', createRbacMiddleware ('SUPER_ADMIN', 'ADMIN'), checkData(updateUserSchema), userController.update);

  // DELETE
  router.delete('/:id', createRbacMiddleware ('SUPER_ADMIN'), userController.delete);

  router.post('/logout', userController.logout);

  return router;
}
export default function createTaskController({ taskService, logger }) {
  return {
    async getAll(req, res, next) {
      try {
        const tasks = await taskService.getAllTasks(req.user);
        res.status(200).json({ 
          success: true, 
          message: "Tasks fetched successfully.",
          data: tasks 
        });
      } catch (err) { next(err); }
    },

    async getById(req, res, next) {
      try {
        const task = await taskService.getTaskById(req.params.id, req.user);
        res.status(200).json({ 
          success: true, 
          message: "Task details retrieved successfully.",
          data: task 
        });
      } catch (err) { next(err); }
    },

    async create(req, res, next) {
      try {
        const task = await taskService.createTask({ ...req.body, userId: req.user.id });
        logger.info(`Task created by user ${req.user.id}`);
        res.status(201).json({ 
          success: true, 
          message: "Task created successfully.",
          data: task 
        });
      } catch (err) { next(err); }
    },

    async update(req, res, next) {
      try {
        const data = await taskService.updateTask(req.params.id, req.user, req.body);
        res.status(200).json({ 
          success: true, 
          message: "Task has been updated.",
          data: data 
        });
      } catch (err) { next(err); }
    },

    async delete(req, res, next) {
      try {
        await taskService.deleteTask(req.params.id, req.user);
        res.status(200).json({ 
          success: true, 
          message: "Task deleted successfully." 
        });
      } catch (err) { next(err); }
    }
  };
}
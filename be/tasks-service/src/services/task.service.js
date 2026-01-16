export default function createTaskService({taskRepo, redisClient}) {
  const cache_key = "tasks:list";

  return {
    async getAllTasks(userId) {
      const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(userId.role);
      const cacheKey = isAdmin ? `${cache_key}:all`:`${cache_key}:${user.id}`;

      try {
        const cachedData = await redisClient.get(cacheKey);
        if (cachedData){
          console.log("Cache Hit!");
          return JSON.parse(cachedData);
        }
      } catch (err){
        console.error("Redis Error", err);
      }

      console.log("Cache Miss - Fetching from DB");

      const tasks = isAdmin ? await taskRepo.findAll() : await taskRepo.findByUserId(user.id);
      try {
        await redisClient.set(cacheKey, JSON.stringify(tasks), {
          EX: 60
        });
      } catch (err) {
        console.error("Redis Save Error", err);
      }
      return tasks;
    },

    async getTaskById(taskId, user) {
      const task = await taskRepo.findById(taskId);
      if (!task) throw new Error("Task not found");

      const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(user.role);
      if (!isAdmin && task.userId !== user.id) {
        throw new Error("Forbidden: You do not have access to this task");
      }
      return task;
    },

    async createTask(data) {
      const newTask = await taskRepo.create({
        title: data.title,
        description: data.description,
        userId: data.userId
      });

      try {
        await redisClient.del(`${cache_key}:all`);
        await redisClient.del(`${cache_key}:${data.userId}`);
      } catch (err) {
        console.error("Redis Delete Error:", err);
      }
      return newTask;
    },

    async updateTask(taskId, user, updateData) {
      const task = await taskRepo.findById(taskId);
      if (!task) throw new Error("Task not found.");

      if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
        throw new Error("Forbidden: You do not have the permission to update tasks.");
      }

      const updated = await taskRepo.update(taskId, updateData);

      try {
        await redisClient.del(`${cache_key}:all`);
        await redisClient.del(`${cache_key}:${task.userId}`);
      } catch (err) {
        console.error("Redis Update Cache Error:", err);
      }
      return updated;
    },

    async deleteTask(taskId, user) {
      if (user.role !== 'SUPER_ADMIN') {
        throw new Error("Forbidden: You do not have the permission to delete the tasks.");
      }

      const task = await taskRepo.findById(taskId);
      if (!task) throw new Error("Task not found.");

      const result = await taskRepo.remove(taskId);

      try {
        await redisClient.del(`${cache_key}:all`);
        await redisClient.del(`${cache_key}:${task.userId}`);
      } catch (err) {
        console.error("Redis Delete Cache Error:", err);
      }
      return result;
    }
  };
}
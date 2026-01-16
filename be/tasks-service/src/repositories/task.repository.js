import {v7 as uuidv7} from "uuid";

export default function createTaskRepository({ prisma }) {
  return {
    async findAll(){
      return await prisma.task.findMany({
        orderBy: {createdAt: 'desc'},
      });
    },

    async findByUserId(userId) {
      return await prisma.task.findMany({
        where: { userId: Number(userId) },
        orderBy: { createdAt: 'desc' }
      });
    },

    async findById(taskId) {
      return await prisma.task.findUnique({
        where: { id: taskId }
      });
    },

    async create(data) {
      return await prisma.task.create({
        data: {
          id: uuidv7(),
          title: data.title,
          description: data.description,
          userId: Number(data.userId),
          isCompleted: data.isCompleted || false
        }
      });
    },

    async update(taskId, data) {
      return await prisma.task.update({
        where: { id: taskId },
        data: data
      });
    },

    async remove(taskId) {
      return await prisma.task.delete({
        where: { id: taskId }
      });
    }
  };
}
import Joi from "joi";

export const createTaskSchema = Joi.object({
  title: Joi.string().trim().min(3).max(100),
  description: Joi.string().trim().max(500).allow('', null),
  isCompleted: Joi.boolean().default(false),
});

export const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).optional(),
  description: Joi.string().min(7).max(500).allow('', null).optional(),
  isCompleted: Joi.boolean().optional(),
}).min(1);
import Joi from 'joi';

export const createTaskSchema = Joi.object({
    title: Joi.string().required(),
    description: Joi.string().optional(),
    subTasks: Joi.array().items(Joi.object({
        title: Joi.string().required(),
        isCompleted: Joi.boolean()
    })),
    startDate: Joi.date(),
    endDate: Joi.date(),
    group: Joi.string().hex().length(24).optional() // Group ID
});

export const updateTaskSchema = Joi.object({
    title: Joi.string(),
    description: Joi.string(),
    status: Joi.string().valid('todo', 'in_progress', 'completed'),
    subTasks: Joi.array().items(Joi.object({
        title: Joi.string(),
        isCompleted: Joi.boolean(),
        _id: Joi.string().optional()
    })),
    startDate: Joi.date(),
    endDate: Joi.date(),
    group: Joi.string().hex().length(24).optional()
});

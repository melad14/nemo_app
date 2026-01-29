import Joi from 'joi';

export const createGroupSchema = Joi.object({
    name: Joi.string().required().min(3),
    members: Joi.array().items(Joi.string().hex().length(24)).optional() // Initial members
});

export const addMemberSchema = Joi.object({
    userId: Joi.string().hex().length(24).required()
});

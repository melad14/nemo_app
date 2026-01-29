import Joi from 'joi';

export const createPlanSchema = Joi.object({
    title: Joi.string().required(),
    description: Joi.string(),
    type: Joi.string().valid('free', 'invitation').required(),
    durationDays: Joi.number().integer().min(1).required()
});

export const joinPlanSchema = Joi.object({
    invitationLink: Joi.string().optional() // Required if plan is invitation only
});

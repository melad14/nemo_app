import Joi from 'joi';

export const registerSchema = Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    phoneNumber: Joi.string().pattern(/^[0-9+]+$/).min(10).max(15).optional(),
    role: Joi.string().valid('disciple', 'mentor', 'admin').default('disciple')
});

export const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
});

export const updateProfileSchema = Joi.object({
    name: Joi.string().min(2).max(50),
    email: Joi.string().email(),
    phoneNumber: Joi.string().pattern(/^[0-9+]+$/).min(10).max(15),
    profilePicture: Joi.string().uri(),
    spiritualProfile: Joi.object({
        subStatus: Joi.string().valid('seeker', 'new_believer', 'growing', 'mature', 'leader'),
        backgroundInfo: Joi.string().max(1000),
        needs: Joi.array().items(Joi.string()),
        surveyCompleted: Joi.boolean()
    }),
    currentTrack: Joi.string().valid('new_believer_track', 'custom_track', 'servant_preparation'),
    isActive: Joi.boolean(),
    password: Joi.string().forbidden(),
    passwordConfirm: Joi.string().forbidden()
});

export const forgotPasswordSchema = Joi.object({
    email: Joi.string().email().required()
});

export const resetPasswordSchema = Joi.object({
    password: Joi.string().min(6).required(),
    confirmPassword: Joi.string().valid(Joi.ref('password')).required()
});

export const verifyAccountSchema = Joi.object({
    code: Joi.string().length(6).required()
});

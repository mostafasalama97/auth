import Joi from 'joi';

const passwordSchema = Joi.string()
  .min(8, 'utf8')
  .pattern(/[a-zA-Z]/, 'at least one letter')
  .pattern(/[0-9]/, 'at least one number')
  .pattern(/[!@#$%^&*(),.?":{}|<>]/, 'at least one special character')
  .required()
  .messages({
    'string.min': 'Password must be at least 8 characters long',
    'string.pattern.name': 'Password must contain {{#name}}',
  });

export const signUpSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please enter a valid email address',
    'any.required': 'Email is required',
  }),
  name: Joi.string().min(3).max(100).required().messages({
    'string.min': 'Name must be at least 3 characters long',
    'any.required': 'Name is required',
  }),
  password: passwordSchema,
});

export const signInSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please enter a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
  }),
});

import { promisify } from 'util';
import jwt from 'jsonwebtoken';
import { AppErr } from "../utils/AppErr.js";
import { catchAsyncErr } from "../utils/catcherr.js";
import User from '../databases/models/user.model.js';

export const protectedRoutes = catchAsyncErr(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppErr('You are not logged in! Please log in to get access.', 401, 'UNAUTHORIZED', 'Missing Authorization Header'));
  }

  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET || 'your-secret-key');

  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(new AppErr('The user belonging to this token does no longer exist.', 401, 'UNAUTHORIZED', 'User not found'));
  }

  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(new AppErr('User recently changed password! Please log in again.', 401, 'UNAUTHORIZED', 'Password changed'));
  }

  req.user = currentUser;
  req.userRole = currentUser.role;
  next();
});

export const allowTo = (...roles) => {
  return catchAsyncErr(async (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      return next(new AppErr('You do not have permission to perform this action', 403, 'FORBIDDEN', 'Insufficient permissions'));
    }
    next();
  });
};

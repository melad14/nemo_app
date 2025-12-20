import { AppErr } from "../utils/AppErr.js";
import { catchAsyncErr } from "../utils/catcherr.js";

export const protectedRoutes = catchAsyncErr(async (req, res, next) => {
  const role = req.headers['x-user-role'];

  if (!role || !['admin', 'user'].includes(role.toLowerCase())) {
    return next(new AppErr('Authentication required',401,'UNAUTHORIZED','X-User-Role header is missing or invalid'));}

  req.userRole = role.toLowerCase();
  next();
});

export const allowTo = (...roles) => {
  return catchAsyncErr(async (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      return next(new AppErr('You do not have permission to perform this action',403,'FORBIDDEN','Admin role required for this operation' ))}
    next();
  });
};

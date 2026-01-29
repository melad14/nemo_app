import { catchAsyncErr } from '../../utils/catcherr.js';
import { AppErr } from '../../utils/AppErr.js';
import User from '../../databases/models/user.model.js';
import { globalRes } from '../../middleware/globalRes.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sendEmail } from '../../utils/sendEmail.js';

const signToken = id => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
        expiresIn: process.env.JWT_EXPIRES_IN || '90d'
    });
};

const createSendToken = (user, statusCode, res, message) => {
    const token = signToken(user._id);
    user.password = undefined;
    globalRes(res, statusCode, message, { user, token });
};

export const register = catchAsyncErr(async (req, res, next) => {
    const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verifyCodeExpires = Date.now() + 10 * 60 * 1000;

    const newUser = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        phoneNumber: req.body.phoneNumber,
        role: req.body.role || 'disciple',
        verifyCode,
        verifyCodeExpires,
        isVerified: false
    });

    try {
        await sendEmail({
            email: newUser.email,
            subject: 'Your Nemo Verification Code',
            message: `Your verification code is: ${verifyCode}. It expires in 10 minutes.`
        });
    } catch (err) {
        console.error('Email send failed:', err);
    }

    globalRes(res, 201, 'User registered successfully. Please check your email for the verification code.', { email: newUser.email });
});

export const verifyAccount = catchAsyncErr(async (req, res, next) => {
    const { email, code } = req.body;

    if (!email || !code) {
        return next(new AppErr('Please provide email and code', 400, 'BAD_REQUEST', 'Missing fields'));
    }

    const user = await User.findOne({
        email,
        verifyCode: code,
        verifyCodeExpires: { $gt: Date.now() }
    });

    if (!user) {
        return next(new AppErr('Invalid or expired code', 400, 'BAD_REQUEST', 'Invalid Code'));
    }

    user.isVerified = true;
    user.verifyCode = undefined;
    user.verifyCodeExpires = undefined;
    user.isActive = true;
    await user.save();

    createSendToken(user, 200, res, 'Account verified successfully');
});

export const login = catchAsyncErr(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new AppErr('Please provide email and password!', 400, 'BAD_REQUEST', 'Missing credentials'));
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.correctPassword(password, user.password))) {
        return next(new AppErr('Incorrect email or password', 401, 'UNAUTHORIZED', 'Invalid credentials'));
    }

    if (!user.isVerified) {
        return next(new AppErr('Account not verified. Please verify your email.', 401, 'UNAUTHORIZED', 'Unverified Account'));
    }

    createSendToken(user, 200, res, 'Logged in successfully');
});

export const getProfile = catchAsyncErr(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    globalRes(res, 200, 'User profile retrieved', { user });
});

export const updateProfile = catchAsyncErr(async (req, res, next) => {
    if (req.body.password || req.body.passwordConfirm) {
        return next(new AppErr('This route is not for password updates. Please use /updateMyPassword.', 400, 'BAD_REQUEST', 'Password update not allowed here'));
    }

    const filteredBody = {
        name: req.body.name,
        email: req.body.email
    };

    const updatedUser = await User.findByIdAndUpdate(req.user.id, filteredBody, {
        new: true,
        runValidators: true
    });

    globalRes(res, 200, 'Profile updated successfully', { user: updatedUser });
});

export const deleteAccount = catchAsyncErr(async (req, res, next) => {
    await User.findByIdAndDelete(req.user.id);
    globalRes(res, 200, 'Account deleted successfully', null);
});

export const getAllUsers = catchAsyncErr(async (req, res, next) => {
    const users = await User.find();
    globalRes(res, 200, 'All users retrieved', { users });
});

export const forgotPassword = catchAsyncErr(async (req, res, next) => {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
        return next(new AppErr('There is no user with email address.', 404, 'NOT_FOUND', 'Email not found'));
    }

    globalRes(res, 200, 'Token sent to email! (Mock)', null);
});

export const resetPassword = catchAsyncErr(async (req, res, next) => {
    globalRes(res, 200, 'Password reset successful', null);
});

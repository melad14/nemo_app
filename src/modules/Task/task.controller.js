import Task from '../../databases/models/task.model.js';
import { globalRes } from '../../middleware/globalRes.js';
import { catchAsyncErr } from '../../utils/catcherr.js';
import { AppErr } from '../../utils/AppErr.js';

export const createTask = catchAsyncErr(async (req, res, next) => {
    const task = await Task.create({
        ...req.body,
        user: req.user.id
    });
    globalRes(res, 201, 'Task created successfully', { task });
});

export const getTasks = catchAsyncErr(async (req, res, next) => {
    const tasks = await Task.find({ user: req.user.id }).populate('group', 'name');
    globalRes(res, 200, 'Tasks retrieved', { tasks });
});

export const getTask = catchAsyncErr(async (req, res, next) => {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) return next(new AppErr('Task not found', 404));
    globalRes(res, 200, 'Task retrieved', { task });
});

export const updateTask = catchAsyncErr(async (req, res, next) => {
    const task = await Task.findOneAndUpdate(
        { _id: req.params.id, user: req.user.id },
        req.body,
        { new: true, runValidators: true }
    );
    if (!task) return next(new AppErr('Task not found or unauthorized', 404));
    globalRes(res, 200, 'Task updated', { task });
});

export const deleteTask = catchAsyncErr(async (req, res, next) => {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!task) return next(new AppErr('Task not found or unauthorized', 404));
    globalRes(res, 200, 'Task deleted', null);
});

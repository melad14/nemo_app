import Plan from '../../databases/models/plan.model.js';
import Task from '../../databases/models/task.model.js';
import { globalRes } from '../../middleware/globalRes.js';
import { catchAsyncErr } from '../../utils/catcherr.js';
import { AppErr } from '../../utils/AppErr.js';

export const createPlan = catchAsyncErr(async (req, res, next) => {
    const plan = await Plan.create(req.body);
    globalRes(res, 201, 'Plan created successfully', { plan });
});

export const getPlans = catchAsyncErr(async (req, res, next) => {
    const plans = await Plan.find();
    globalRes(res, 200, 'Plans retrieved', { plans });
});

export const joinPlan = catchAsyncErr(async (req, res, next) => {
    const { id } = req.params; // Plan ID
    const { invitationLink } = req.body;

    const plan = await Plan.findById(id);
    if (!plan) return next(new AppErr('Plan not found', 404));

    if (plan.type === 'invitation') {
        if (!invitationLink || invitationLink !== plan.invitationLink) {
            return next(new AppErr('Invalid or missing invitation link', 403));
        }
    }

    const alreadyJoined = plan.users.some(u => u.user.toString() === req.user.id);
    if (alreadyJoined) {
        return next(new AppErr('You are already subscribed to this plan', 400));
    }

    plan.users.push({ user: req.user.id, joinedAt: Date.now() });
    await plan.save();

    globalRes(res, 200, 'Successfully subscribed to plan', { plan });
});

export const getPlanInsights = catchAsyncErr(async (req, res, next) => {
    const plan = await Plan.findById(req.params.id).populate('users.user', 'name email');
    if (!plan) return next(new AppErr('Plan not found', 404));

    const insights = [];

    for (const planUser of plan.users) {
        const tasks = await Task.find({
            user: planUser.user._id,
            createdAt: { $gte: planUser.joinedAt }
        });

        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'completed').length;
        const now = new Date();
        const overdue = tasks.filter(t => t.endDate && t.endDate < now && t.status !== 'completed').length;

        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

        insights.push({
            user: planUser.user,
            stats: {
                totalTasks: total,
                completed,
                failed: overdue,
                percentage
            }
        });
    }

    insights.sort((a, b) => b.stats.percentage - a.stats.percentage);

    globalRes(res, 200, 'Plan insights retrieved', { insights });
});

import Group from '../../databases/models/group.model.js';
import User from '../../databases/models/user.model.js';
import { globalRes } from '../../middleware/globalRes.js';
import { catchAsyncErr } from '../../utils/catcherr.js';
import { AppErr } from '../../utils/AppErr.js';

export const createGroup = catchAsyncErr(async (req, res, next) => {
    const group = await Group.create({
        name: req.body.name,
        admin: req.user.id,
        members: req.body.members || []
    });
    globalRes(res, 201, 'Group created successfully', { group });
});

export const addMemberToGroup = catchAsyncErr(async (req, res, next) => {
    const { userId } = req.body;
    const { id } = req.params; // Group ID

    const group = await Group.findById(id);
    if (!group) return next(new AppErr('Group not found', 404));

    if (group.admin.toString() !== req.user.id && req.userRole !== 'admin') {
        return next(new AppErr('Not authorized to add members to this group', 403));
    }

    if (group.members.includes(userId)) {
        return next(new AppErr('User already in group', 400));
    }

    group.members.push(userId);
    await group.save();

    globalRes(res, 200, 'Member added successfully', { group });
});

export const getMyGroups = catchAsyncErr(async (req, res, next) => {
    const groups = await Group.find({
        $or: [
            { admin: req.user.id },
            { members: req.user.id }
        ]
    }).populate('members', 'name email').populate('admin', 'name');

    globalRes(res, 200, 'User groups retrieved', { groups });
});

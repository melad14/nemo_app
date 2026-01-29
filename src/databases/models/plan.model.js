import mongoose from 'mongoose';
import crypto from 'crypto';

const planSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Plan title is required'],
        trim: true
    },
    description: String,
    type: {
        type: String,
        enum: ['free', 'invitation'],
        default: 'free'
    },
    invitationLink: {
        type: String,
        unique: true,
        sparse: true
    },
    durationDays: {
        type: Number,
        required: [true, 'Duration in days is required']
    },
    users: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        joinedAt: { type: Date, default: Date.now },
        progress: {
            completedTasks: { type: Number, default: 0 },
            failedTasks: { type: Number, default: 0 },
            score: { type: Number, default: 0 }
        }
    }]
}, {
    timestamps: true
});

planSchema.pre('save', async function () {
    if (this.type === 'invitation' && !this.invitationLink) {
        this.invitationLink = crypto.randomBytes(8).toString('hex');
    }
});

const Plan = mongoose.model('Plan', planSchema);

export default Plan;

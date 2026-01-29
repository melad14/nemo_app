import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
        maxlength: [50, 'Name cannot exceed 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters long'],
        select: false
    },
    phoneNumber: {
        type: String,
        trim: true
    },
    profilePicture: {
        type: String, // URL to image
        default: 'default.jpg'
    },
    role: {
        type: String,
        enum: ['disciple', 'mentor', 'admin'],
        default: 'disciple'
    },

    spiritualProfile: {
        subStatus: {
            type: String,
            enum: ['seeker', 'new_believer', 'growing', 'mature', 'leader'],
            default: 'new_believer'
        },
        backgroundInfo: String,
        needs: [String],
        surveyCompleted: {
            type: Boolean,
            default: false
        }
    },


    currentTrack: {
        type: String,
        enum: ['new_believer_track', 'custom_track', 'servant_preparation'],
        default: 'new_believer_track'
    },
    mentorship: {
        mentor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },

        assignedAt: Date
    },


    progress: {
        totalPoints: { type: Number, default: 0 },
        level: { type: Number, default: 1 },
        completedUnits: [String], // Functionally IDs of completed content units
        streakDays: { type: Number, default: 0 },
        lastActivityDate: Date
    },
    badges: [{
        badgeId: String,
        earnedAt: { type: Date, default: Date.now },
        name: String,
        icon: String
    }],

    // System / Auth
    isActive: {
        type: Boolean,
        default: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verifyCode: String,
    verifyCodeExpires: Date,
    lastLogin: Date,
    passwordChangedAt: Date,
    resetPasswordToken: String,
    resetPasswordExpires: Date
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

userSchema.virtual('disciples', {
    ref: 'User',
    localField: '_id',
    foreignField: 'mentorship.mentor'
});

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.correctPassword = async function (candidatePassword, userPassword) {
    return await bcrypt.compare(candidatePassword, userPassword);
};

// Instance method to check if password changed after token was issued
userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
    if (this.passwordChangedAt) {
        const changedTimestamp = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
        return JWTTimestamp < changedTimestamp;
    }
    return false;
};

const User = mongoose.model('User', userSchema);

export default User;

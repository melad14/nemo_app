import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    sku: {
        type: String,
        required: true,
        unique: true,
        match: /^[A-Za-z0-9_-]{3,50}$/
    },
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 200
    },
    description: {
        type: String,
        maxlength: 1000
    },
    category: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100
    },
    type: {
        type: String,
        enum: ['public','private'],
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    discountPrice: {
        type: Number,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    }
}, { timestamps: true });

export const productModel = mongoose.model('Product', productSchema);

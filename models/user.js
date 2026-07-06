import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    firstname: {
        type: String,
        required: true
    },
    lastname: {
        type: String,
        required: true
    },
    profilepic: {
        type: String,
        default: ""
    },
    profilepicpublicid: {
        type: String,
        default: ""

    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: "user",
        enum: ["user", "admin"]
    },
    token: {
        type: String,
        default: ""
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isloggedin: {
        type: Boolean,
        default: false
    },
    otp: {
        type: String,
        default: ""
    },
    otpExpiry: {
        type: Date,
        default: null
    },
    address: {
        type: String,

    },
    city: {
        type: String,

    },
    zipcode: {
        type: String,
    },
    phoneNo: {
        type: String,
    }


},
{timestamps: true });

export const User = mongoose.model("User", userSchema);
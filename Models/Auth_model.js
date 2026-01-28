import mongoose, {Schema} from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import crypto from "crypto";

//user schema model for authentication

const UserSchema = new Schema({

    avatar: {
        type: {
            url: String,
            localPath: String
        },
        default: {
            url: `https://placehold.co/200x200`,
            localPath: ""
        }
    },

    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },

    fullname: {
        type: String,
        trim: true
    },

    password: {
        type: String,
        trim: true
    },

    isEmailVerified: {
        type: Boolean,
        default: false
    },

    refreshToken: {
        type: String
    },
    
    forgotPasswordToken: {
        type: String
    },

    forgotPasswordExpiry: {
        type: Date
    },

    emailVerificationToken: {
        type: String
    },

    emailVerificationExpiry: {
        type: Date
    }

}, {
    timestamps: true,
})


// pre save hook 
// this hook is about prevent 

UserSchema.pre("save", async function() {

    if(!this.isModified("password")) return; // prevents re-hashing when other fields change
    this.password = await bcrypt.hash(this.password, 10);

})


// compare plain text password with stored salted password

UserSchema.methods.isPasswordCorrect = async function(password) {
    return await bcrypt.compare(password, this.password); 
}

// genrate access tokens for server 

UserSchema.methods.genrateAccessToken = function() {
    return jwt.sign(
        {
            // payload
            _id: this._id,
            email: this.email,
            username: this.username,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
};

UserSchema.methods.genrateRefreshToken = function() {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
};

//genrate temporary token that used to one time, sensitive flows eg = Password reset, Email verification, Account recovery

UserSchema.methods.genrateTemporaryToken = function() {

    const unHashedToken = crypto.randomBytes(20).toString("hex");

    const hashToken = crypto
        .createHash("sha256")
        .update(unHashedToken)
        .digest("hex")

    const tokenExpiry = Date.now() + (20 * 60 * 1000);
    return { unHashedToken, hashToken, tokenExpiry }
};

export const User = mongoose.model("User", UserSchema);

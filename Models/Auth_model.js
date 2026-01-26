import mongoose, {Schema} from "mongoose";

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

UserSchema.pre("save", async function(){

    if(!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);

})


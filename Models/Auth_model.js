import mongoose, {Schema} from "mongoose";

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


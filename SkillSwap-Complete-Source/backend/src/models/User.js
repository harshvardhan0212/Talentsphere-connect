import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const cleanSkills = (skills) =>
  Array.isArray(skills)
    ? [...new Set(skills.map((skill) => String(skill).trim()).filter(Boolean))]
    : [];

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [80, "Full name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
      index: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    college: {
      type: String,
      trim: true,
      maxlength: [120, "College cannot exceed 120 characters"],
      default: "",
    },
    branch: {
      type: String,
      trim: true,
      maxlength: [80, "Branch cannot exceed 80 characters"],
      default: "",
    },
    year: {
      type: Number,
      min: [1, "Year must be between 1 and 8"],
      max: [8, "Year must be between 1 and 8"],
      default: null,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, "Bio cannot exceed 500 characters"],
      default: "",
    },
    profilePic: {
      type: String,
      trim: true,
      default: "",
    },
    skillsOffered: {
      type: [String],
      default: [],
      set: cleanSkills,
    },
    skillsWanted: {
      type: [String],
      default: [],
      set: cleanSkills,
    },
   location: {
  type: {
    type: String,
    enum: ["Point"],
    default: "Point",
  },
  coordinates: {
    type: [Number],
    default: [0, 0],
  },
},

rating: {
  type: Number,
  default: 0,
},

reviewsCount: {
  type: Number,
  default: 0,
},

isOnline: {
  type: Boolean,
  default: false,
},

lastSeen: {
  type: Date,
},
  },
  {
    timestamps: true,
    toJSON: {
      transform: (document, returnedObject) => {
        delete returnedObject.password;
        delete returnedObject.__v;
        return returnedObject;
      },
    },
  },
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};


userSchema.index({
  location: "2dsphere",
});

const User = mongoose.model("User", userSchema);

export default User;

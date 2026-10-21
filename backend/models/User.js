const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    onboarding: {
      age: {
        type: Number,
      },

      height: {
        type: Number,
      },

      weight: {
        type: Number,
      },

      goal: {
        type: String,
      },

      level: {
        type: String,
      },

      days: {
        type: Number,
      },

      location: {
        type: String,
      },

      diet: {
        type: String,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
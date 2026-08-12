/**
 * models/User.ts
 *
 * The User Mongoose model.
 *
 * SCHEMA DECISIONS:
 * - email is unique + indexed (we query by email on login)
 * - password is never selected by default (select: false) — this prevents
 *   accidentally sending hashed passwords in API responses
 * - avatar is optional (URL string)
 * - timestamps adds createdAt and updatedAt automatically
 */

import mongoose, { Document, Model, Schema } from 'mongoose';

// The shape of the raw document fields
export interface IUser {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

// The Mongoose Document type (includes _id, save(), etc.)
export interface IUserDocument extends IUser, Document {}

// The Mongoose Model type (includes static methods like findOne, etc.)
export type IUserModel = Model<IUserDocument>;

const userSchema = new Schema<IUserDocument>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Never returned in queries unless explicitly requested
    },
    avatar: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      maxlength: [200, 'Bio cannot exceed 200 characters'],
      default: '',
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
    toJSON: {
      // When converting to JSON (API responses), remove password and __v
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index on email for fast lookups during login
userSchema.index({ email: 1 });

export const User: IUserModel = mongoose.model<IUserDocument>('User', userSchema);

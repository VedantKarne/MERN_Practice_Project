/**
 * models/RefreshToken.ts
 *
 * WHY STORE REFRESH TOKENS IN THE DB:
 * If refresh tokens only live in cookies, you cannot invalidate them server-
 * side (e.g. on logout or security breach). By storing a record in MongoDB
 * we can delete it on logout, making the token permanently invalid even if
 * someone kept a copy of the cookie.
 *
 * This is called the "refresh token rotation" pattern — each refresh issues
 * a new token and invalidates the old one.
 *
 * TTL INDEX:
 * The `expiresAt` field has a MongoDB TTL index. MongoDB automatically
 * deletes documents when their expiresAt time passes. No cron job needed.
 */

import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IRefreshToken {
  user: Types.ObjectId;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface IRefreshTokenDocument extends IRefreshToken, Document {}

export type IRefreshTokenModel = Model<IRefreshTokenDocument>;

const refreshTokenSchema = new Schema<IRefreshTokenDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// TTL index: MongoDB will auto-delete documents once expiresAt has passed
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
refreshTokenSchema.index({ user: 1 });

export const RefreshToken: IRefreshTokenModel = mongoose.model<IRefreshTokenDocument>(
  'RefreshToken',
  refreshTokenSchema
);

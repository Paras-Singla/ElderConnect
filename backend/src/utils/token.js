import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

export const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role, type: 'access' }, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_EXPIRES_IN || '7d',
  });
};

export const generateRefreshToken = (userId, role) => {
  return jwt.sign({ id: userId, role, type: 'refresh' }, ENV.JWT_SECRET, {
    expiresIn: '30d',
  });
};

export const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    if (decoded.type !== 'refresh') {
      return null;
    }
    return decoded;
  } catch (err) {
    return null;
  }
};

export const sendTokenResponse = (user, statusCode, res, message = 'Success', profile = null) => {
  const token = generateToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id, user.role);

  const cookieOptions = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };

  const userObj = user.toObject ? user.toObject() : { ...user };
  delete userObj.password;
  delete userObj.resetPasswordOtp;
  delete userObj.resetPasswordExpires;

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .cookie('refreshToken', refreshToken, cookieOptions)
    .json({
      success: true,
      message,
      token,
      refreshToken,
      user: userObj,
      profile,
      data: {
        user: userObj,
        profile,
      },
    });
};

import { isDbConnected } from '../config/db.js';
import EmailVerificationToken from '../models/EmailVerificationToken.js';
import PasswordResetToken from '../models/PasswordResetToken.js';
import User from '../models/User.js';
import { sendPasswordResetEmail, sendVerificationEmail } from '../services/emailService.js';
import { generateSecureEmailToken, hashToken, signAuthToken } from '../utils/tokenUtils.js';
import {
  isValidEmail,
  normalizeEmail,
  validateName,
  validatePasswordStrength,
} from '../utils/validators.js';

const ensureDb = (res) => {
  if (!isDbConnected()) {
    res.status(503).json({
      success: false,
      message: 'MongoDB is not connected yet. Add MONGODB_URI to server/.env and restart the server.',
    });
    return false;
  }
  return true;
};

/**
 * @desc    Register a new customer account (ALWAYS role: 'user')
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    if (!ensureDb(res)) return;

    const { name, email, password } = req.body;
    const nameError = validateName(name);
    if (nameError) return res.status(400).json({ success: false, message: nameError });

    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    const passwordError = validatePasswordStrength(password);
    if (passwordError) return res.status(400).json({ success: false, message: passwordError });

    const normalizedEmail = normalizeEmail(email);
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Try logging in instead.',
      });
    }

    // Security rule: never trust role from client payload
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'user',
      isEmailVerified: false,
    });

    // Generate 24-hour email verification token (store only SHA-256 hash)
    const { rawToken, tokenHash } = generateSecureEmailToken();
    await EmailVerificationToken.create({
      user: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const emailResult = await sendVerificationEmail({
      to: user.email,
      name: user.name,
      rawToken,
    });

    const token = signAuthToken(user);

    return res.status(201).json({
      success: true,
      message: emailResult.delivered
        ? 'Account created! Please check your email inbox to verify your address.'
        : 'Account created! SMTP is not configured yet — use the development verification link shown below.',
      token,
      user: user.toSafeObject(),
      emailVerification: {
        delivered: emailResult.delivered,
        previewMode: emailResult.previewMode,
        ...(emailResult.devActionUrl ? { devActionUrl: emailResult.devActionUrl } : {}),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Authenticate user and issue JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    if (!ensureDb(res)) return;

    const { email, password } = req.body;
    if (!isValidEmail(email) || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both a valid email and your password.',
      });
    }

    const user = await User.findOne({ email: normalizeEmail(email) }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signAuthToken(user);

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
};

/**
 * @desc    Update authenticated user profile basics
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, defaultAddress } = req.body;

    if (name !== undefined) {
      const nameError = validateName(name);
      if (nameError) return res.status(400).json({ success: false, message: nameError });
      req.user.name = name.trim();
    }

    if (phone !== undefined) {
      req.user.phone = String(phone).trim().slice(0, 20);
    }

    if (defaultAddress && typeof defaultAddress === 'object') {
      req.user.defaultAddress = {
        street: String(defaultAddress.street || '').trim().slice(0, 140),
        city: String(defaultAddress.city || '').trim().slice(0, 60),
        state: String(defaultAddress.state || '').trim().slice(0, 60),
        pincode: String(defaultAddress.pincode || '').trim().slice(0, 12),
      };
    }

    await req.user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: req.user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Logout endpoint (client discards JWT)
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
};

/**
 * @desc    Verify user email via one-time token
 * @route   POST /api/auth/verify-email
 * @access  Public
 */
export const verifyEmail = async (req, res, next) => {
  try {
    if (!ensureDb(res)) return;

    const rawToken = String(req.body?.token || req.query?.token || '').trim();
    if (!rawToken) {
      return res.status(400).json({ success: false, message: 'Verification token is missing.' });
    }

    const tokenDoc = await EmailVerificationToken.findOne({
      tokenHash: hashToken(rawToken),
      expiresAt: { $gt: new Date() },
    });

    if (!tokenDoc) {
      return res.status(400).json({
        success: false,
        message: 'This verification link is invalid or has expired. Please request a new one.',
      });
    }

    const user = await User.findById(tokenDoc.user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    user.isEmailVerified = true;
    await user.save({ validateBeforeSave: false });
    await EmailVerificationToken.deleteMany({ user: user._id });

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully! Your account is now fully activated.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Resend verification email for authenticated user
 * @route   POST /api/auth/resend-verification
 * @access  Private
 */
export const resendVerification = async (req, res, next) => {
  try {
    if (req.user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Your email address is already verified.',
      });
    }

    await EmailVerificationToken.deleteMany({ user: req.user._id });

    const { rawToken, tokenHash } = generateSecureEmailToken();
    await EmailVerificationToken.create({
      user: req.user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const emailResult = await sendVerificationEmail({
      to: req.user.email,
      name: req.user.name,
      rawToken,
    });

    return res.status(200).json({
      success: true,
      message: emailResult.delivered
        ? 'A fresh verification email has been sent to your inbox.'
        : 'Verification link generated in development preview mode (SMTP not configured).',
      emailVerification: {
        delivered: emailResult.delivered,
        previewMode: emailResult.previewMode,
        ...(emailResult.devActionUrl ? { devActionUrl: emailResult.devActionUrl } : {}),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Request password reset link (safe anti-enumeration response)
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
  try {
    if (!ensureDb(res)) return;

    const { email } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    const user = await User.findOne({ email: normalizeEmail(email) });
    let emailMeta = { delivered: false, previewMode: false };

    if (user) {
      await PasswordResetToken.deleteMany({ user: user._id });

      const { rawToken, tokenHash } = generateSecureEmailToken();
      await PasswordResetToken.create({
        user: user._id,
        tokenHash,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
      });

      emailMeta = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        rawToken,
      });
    }

    return res.status(200).json({
      success: true,
      message:
        'If an account exists with that email, we have sent a password reset link (valid for 15 minutes).',
      ...(emailMeta.devActionUrl
        ? {
            passwordResetPreview: {
              previewMode: true,
              devActionUrl: emailMeta.devActionUrl,
            },
          }
        : {}),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Reset password using secure expiring token
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = async (req, res, next) => {
  try {
    if (!ensureDb(res)) return;

    const { token, password } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Reset token is missing.' });
    }

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      return res.status(400).json({ success: false, message: passwordError });
    }

    const tokenDoc = await PasswordResetToken.findOne({
      tokenHash: hashToken(token),
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!tokenDoc) {
      return res.status(400).json({
        success: false,
        message: 'This password reset link is invalid or has expired. Please request a new one.',
      });
    }

    const user = await User.findById(tokenDoc.user).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    user.password = password;
    await user.save();

    tokenDoc.used = true;
    await tokenDoc.save();
    await PasswordResetToken.deleteMany({ user: user._id, _id: { $ne: tokenDoc._id } });

    return res.status(200).json({
      success: true,
      message: 'Your password has been reset successfully. You can now sign in.',
    });
  } catch (error) {
    return next(error);
  }
};

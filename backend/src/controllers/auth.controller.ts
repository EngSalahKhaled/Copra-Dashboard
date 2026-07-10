import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { AuthRequest } from '../middlewares/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'copra_jwt_secret_key_2026_super_secure_random';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'copra_jwt_refresh_secret_key_2026_super_secure_random';

const generateTokens = (user: { id: string; email: string; role: string; permissions: any }) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role, permissions: user.permissions },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
};

export const login = async (req: Request, res: Response) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, error: 'Email/Username and password are required' });
    }

    // Find user by email or username
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { username: identifier }
        ]
      }
    });

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(430).json({ success: false, error: 'Account has been deactivated. Contact system admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user);

    // Save refresh token in database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken,
        expiresAt
      }
    });

    // Logging the successful login activity
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'User logged in successfully',
        ipAddress: req.ip
      }
    });

    return res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role,
        permissions: user.permissions,
        avatar: user.avatar
      }
    });
  } catch (error: any) {
    console.error('Login Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Email or Username already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // If first user, make them Super Admin. Otherwise, User.
    const userCount = await prisma.user.count();
    const role = userCount === 0 ? 'Super Admin' : 'User';
    const permissions = role === 'Super Admin' ? { all: true } : {};

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        username,
        email,
        password: hashedPassword,
        role,
        permissions
      }
    });

    // Logging registration
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: `User registered (${role})`,
        ipAddress: req.ip
      }
    });

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken,
        expiresAt
      }
    });

    return res.status(201).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role,
        permissions: user.permissions
      }
    });
  } catch (error: any) {
    console.error('Registration Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ success: false, error: 'Refresh token is required' });
    }

    // Find token in database
    const savedSession = await prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true }
    });

    if (!savedSession || savedSession.expiresAt < new Date()) {
      if (savedSession) {
        await prisma.session.delete({ where: { refreshToken } });
      }
      return res.status(403).json({ success: false, error: 'Session expired. Please log in again.' });
    }

    const secret = process.env.JWT_REFRESH_SECRET || 'copra_jwt_refresh_secret_key_2026_super_secure_random';
    
    jwt.verify(refreshToken, secret, async (err: any, decoded: any) => {
      if (err) {
        return res.status(403).json({ success: false, error: 'Invalid refresh token' });
      }

      const user = savedSession.user;
      if (!user.isActive) {
        return res.status(430).json({ success: false, error: 'User is deactivated' });
      }

      const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

      // Rotate Refresh Token
      await prisma.session.delete({ where: { refreshToken } });

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      await prisma.session.create({
        data: {
          userId: user.id,
          refreshToken: newRefreshToken,
          expiresAt
        }
      });

      return res.status(200).json({
        success: true,
        accessToken,
        refreshToken: newRefreshToken
      });
    });
  } catch (error: any) {
    console.error('Token Refresh Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await prisma.session.deleteMany({
        where: { refreshToken }
      });
    }

    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error: any) {
    console.error('Logout Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        phone: user.phone,
        bio: user.bio,
        avatar: user.avatar,
        role: user.role,
        permissions: user.permissions
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const { name, phone, bio, avatar } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name,
        phone,
        bio,
        avatar
      }
    });

    return res.status(200).json({
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        name: updatedUser.name,
        phone: updatedUser.phone,
        bio: updatedUser.bio,
        avatar: updatedUser.avatar,
        role: updatedUser.role,
        permissions: updatedUser.permissions
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/db';

export const getUsers = async (req: Request, res: Response) => {
  try {
    const { search, role, page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { email: { contains: String(search), mode: 'insensitive' } },
        { username: { contains: String(search), mode: 'insensitive' } }
      ];
    }

    if (role && role !== 'All') {
      whereClause.role = String(role);
    }

    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        where: whereClause,
        select: {
          id: true,
          email: true,
          username: true,
          name: true,
          phone: true,
          role: true,
          permissions: true,
          isActive: true,
          createdAt: true
        },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where: whereClause })
    ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error: any) {
    console.error('Get Users Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, username, email, password, role, permissions } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, username, email, and password are required' });
    }

    // Check duplicate
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Email or Username already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        username,
        email,
        password: hashedPassword,
        role: role || 'User',
        permissions: permissions || {}
      }
    });

    return res.status(201).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error('Create User Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, role, permissions, isActive, phone, bio } = req.body;

    // Verify user exists
    const userExists = await prisma.user.findUnique({ where: { id } });
    if (!userExists) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Protect super admin deactivation
    if (userExists.role === 'Super Admin' && isActive === false) {
      return res.status(430).json({ success: false, error: 'Cannot deactivate Super Admin account' });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        name,
        role,
        permissions,
        isActive,
        phone,
        bio
      }
    });

    return res.status(200).json({
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        permissions: updatedUser.permissions,
        isActive: updatedUser.isActive
      }
    });
  } catch (error: any) {
    console.error('Update User Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const userExists = await prisma.user.findUnique({ where: { id } });
    if (!userExists) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (userExists.role === 'Super Admin') {
      return res.status(430).json({ success: false, error: 'Cannot delete Super Admin' });
    }

    await prisma.user.delete({ where: { id } });

    return res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error: any) {
    console.error('Delete User Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

import { Request, Response } from 'express';
import prisma from '../config/db';

export const getSettings = async (req: Request, res: Response) => {
  try {
    let settings = await prisma.companySetting.findUnique({
      where: { id: 'default' }
    });

    if (!settings) {
      // Create defaults if not present
      settings = await prisma.companySetting.create({
        data: {
          id: 'default',
          name: 'Copra Enterprise ERP',
          currency: 'SAR',
          taxRate: 15.00
        }
      });
    }

    return res.status(200).json({ success: true, settings });
  } catch (error: any) {
    console.error('Get Settings Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  try {
    const { name, logo, address, phone, email, taxNumber, taxRate, currency, emailHost, emailPort, emailUser, emailPass, smsApiUrl, smsApiKey } = req.body;

    const settings = await prisma.companySetting.upsert({
      where: { id: 'default' },
      update: {
        name,
        logo,
        address,
        phone,
        email,
        taxNumber,
        taxRate,
        currency,
        emailHost,
        emailPort,
        emailUser,
        emailPass,
        smsApiUrl,
        smsApiKey
      },
      create: {
        id: 'default',
        name,
        logo,
        address,
        phone,
        email,
        taxNumber,
        taxRate,
        currency,
        emailHost,
        emailPort,
        emailUser,
        emailPass,
        smsApiUrl,
        smsApiKey
      }
    });

    return res.status(200).json({ success: true, settings });
  } catch (error: any) {
    console.error('Update Settings Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal Server Error' });
  }
};

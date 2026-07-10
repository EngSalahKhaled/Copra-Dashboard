import { MockDatabase } from './baseRepository';

export interface CompanySettings {
  id: string;
  companyId: string;
  name: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
  taxNumber: string;
  taxRate: number;
  currency: string;
  invoicePrefix: string;
  emailHost: string;
  emailPort: number;
  emailUser: string;
  emailPass: string;
  smsApiUrl: string;
  smsApiKey: string;
}

const DEFAULT_SETTINGS: CompanySettings = {
  id: 'set-001',
  companyId: 'mock-company-001',
  name: 'مؤسسة كوبرا المتميزة',
  logo: '/cobra_logo.png',
  address: 'الرياض، حي النخيل، طريق الملك فهد',
  phone: '920012345',
  email: 'info@copra.com',
  taxNumber: '300999888700003',
  taxRate: 15.00,
  currency: 'SAR',
  invoicePrefix: 'INV-',
  emailHost: 'smtp.copra.com',
  emailPort: 587,
  emailUser: 'notifications@copra.com',
  emailPass: 'password123',
  smsApiUrl: 'https://api.sms-gateway.com/send',
  smsApiKey: 'sms-api-key-9922'
};

export const settingsRepository = {
  getSettings: async (companyId?: string | null): Promise<CompanySettings> => {
    const list = MockDatabase.getTable<CompanySettings>('company_settings');
    if (list.length === 0) {
      MockDatabase.insertRecord<CompanySettings>('company_settings', DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    return list[0];
  },

  updateSettings: async (companyId: string | null | undefined, updates: Partial<CompanySettings>): Promise<CompanySettings | null> => {
    const current = await settingsRepository.getSettings(companyId);
    const updated = MockDatabase.updateRecord<CompanySettings>('company_settings', current.id, updates);
    return updated;
  }
};

import { MockDatabase } from './baseRepository';
import { Product } from '@/mock-data/products';
import { Warehouse, InventoryVoucher, InventoryCounting, PriceList } from '@/mock-data/inventory';

export const inventoryRepository = {
  // ─── PRODUCTS ──────────────────────────────────────────────────────────────
  getProducts: async (companyId?: string | null): Promise<Product[]> => {
    const list = MockDatabase.getTable<Product>('products');
    return list.map(p => ({
      ...p,
      cost_price: p.cost_price ?? p.cost ?? 0,
      cost: p.cost ?? p.cost_price ?? 0
    }));
  },

  getProductById: async (id: string): Promise<Product | null> => {
    const list = await inventoryRepository.getProducts();
    return list.find(item => item.id === id) || null;
  },

  createProduct: async (product: Omit<Product, 'id' | 'created_at'>): Promise<Product> => {
    const newProduct: Product = {
      ...product,
      id: `prd-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<Product>('products', newProduct);
  },

  updateProduct: async (id: string, updates: Partial<Product>): Promise<Product | null> => {
    return MockDatabase.updateRecord<Product>('products', id, updates);
  },

  deleteProduct: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<Product>('products', id);
  },

  // ─── WAREHOUSES ─────────────────────────────────────────────────────────────
  getWarehouses: async (companyId?: string | null): Promise<Warehouse[]> => {
    return MockDatabase.getTable<Warehouse>('warehouses');
  },

  getWarehouseById: async (id: string): Promise<Warehouse | null> => {
    const list = MockDatabase.getTable<Warehouse>('warehouses');
    return list.find(item => item.id === id) || null;
  },

  createWarehouse: async (warehouse: Omit<Warehouse, 'id' | 'created_at'>): Promise<Warehouse> => {
    const newWarehouse: Warehouse = {
      ...warehouse,
      id: `wh-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<Warehouse>('warehouses', newWarehouse);
  },

  updateWarehouse: async (id: string, updates: Partial<Warehouse>): Promise<Warehouse | null> => {
    return MockDatabase.updateRecord<Warehouse>('warehouses', id, updates);
  },

  deleteWarehouse: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<Warehouse>('warehouses', id);
  },

  // ─── VOUCHERS (INVENTORY ADJUSTMENTS) ───────────────────────────────────────
  getVouchers: async (companyId?: string | null): Promise<InventoryVoucher[]> => {
    return MockDatabase.getTable<InventoryVoucher>('inventory_vouchers');
  },

  createVoucher: async (voucher: Omit<InventoryVoucher, 'id' | 'created_at'>): Promise<InventoryVoucher> => {
    const newVoucher: InventoryVoucher = {
      ...voucher,
      id: `iv-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<InventoryVoucher>('inventory_vouchers', newVoucher);
  },

  // ─── COUNTINGS (INVENTORY COUNTINGS) ────────────────────────────────────────
  getCountings: async (companyId?: string | null): Promise<InventoryCounting[]> => {
    return MockDatabase.getTable<InventoryCounting>('inventory_countings');
  },

  createCounting: async (counting: Omit<InventoryCounting, 'id' | 'created_at'>): Promise<InventoryCounting> => {
    const newCounting: InventoryCounting = {
      ...counting,
      id: `ic-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<InventoryCounting>('inventory_countings', newCounting);
  },

  updateCounting: async (id: string, updates: Partial<InventoryCounting>): Promise<InventoryCounting | null> => {
    return MockDatabase.updateRecord<InventoryCounting>('inventory_countings', id, updates);
  },

  // ─── PRICE LISTS ────────────────────────────────────────────────────────────
  getPriceLists: async (companyId?: string | null): Promise<PriceList[]> => {
    return MockDatabase.getTable<PriceList>('price_lists');
  },

  createPriceList: async (priceList: Omit<PriceList, 'id' | 'created_at'>): Promise<PriceList> => {
    const newPriceList: PriceList = {
      ...priceList,
      id: `pl-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<PriceList>('price_lists', newPriceList);
  },

  updatePriceList: async (id: string, updates: Partial<PriceList>): Promise<PriceList | null> => {
    return MockDatabase.updateRecord<PriceList>('price_lists', id, updates);
  }
};

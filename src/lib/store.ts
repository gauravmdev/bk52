import { Category, FoodItem, Quote, Vendor, Customer } from './types';

// Mock data store - in production, this would be replaced with Supabase
class DataStore {
  private categories: Category[] = [
    {
      id: '1',
      name: 'Biryani',
      description: 'Signature biryani dishes',
      createdAt: new Date('2024-01-01'),
    },
    {
      id: '2',
      name: 'Appetizers',
      description: 'Light bites and starters',
      createdAt: new Date('2024-01-01'),
    },
    {
      id: '3',
      name: 'Main Courses',
      description: 'Hearty main dishes',
      createdAt: new Date('2024-01-01'),
    },
    {
      id: '4',
      name: 'Desserts',
      description: 'Sweet treats and confections',
      createdAt: new Date('2024-01-01'),
    },
    {
      id: '5',
      name: 'Beverages',
      description: 'Drinks and refreshments',
      createdAt: new Date('2024-01-01'),
    },
  ];

  private vendors: Vendor[] = [
    {
      id: '1',
      name: 'In-House Kitchen',
      contactPerson: 'Chef Ramesh',
      phone: '555-1000',
      email: 'kitchen@biryaniking52.com',
      createdAt: new Date('2024-01-01'),
    },
    {
      id: '2',
      name: 'Spice Paradise Suppliers',
      contactPerson: 'Anil Kumar',
      phone: '555-2000',
      email: 'anil@spiceparadise.com',
      createdAt: new Date('2024-01-01'),
    },
    {
      id: '3',
      name: 'Fresh Farms Co.',
      contactPerson: 'Priya Sharma',
      phone: '555-3000',
      email: 'priya@freshfarms.com',
      createdAt: new Date('2024-01-01'),
    },
  ];

  private foodItems: FoodItem[] = [
    { 
      id: '1', 
      name: 'Chicken Biryani', 
      description: 'Aromatic basmati rice with tender chicken', 
      categoryId: '1', 
      diet: 'non-veg',
      vendorPrices: [
        { vendorId: '1', costPrice: 120, retailPrice: 180 },
        { vendorId: '2', costPrice: 100, retailPrice: 180 },
      ],
      createdAt: new Date() 
    },
    { 
      id: '2', 
      name: 'Mutton Biryani', 
      description: 'Premium mutton pieces with fragrant rice', 
      categoryId: '1', 
      diet: 'non-veg',
      vendorPrices: [
        { vendorId: '1', costPrice: 180, retailPrice: 250 },
      ],
      createdAt: new Date() 
    },
    { 
      id: '3', 
      name: 'Veg Biryani', 
      description: 'Mixed vegetables in aromatic rice', 
      categoryId: '1', 
      diet: 'veg',
      vendorPrices: [
        { vendorId: '1', costPrice: 80, retailPrice: 120 },
        { vendorId: '3', costPrice: 70, retailPrice: 120 },
      ],
      createdAt: new Date() 
    },
    { 
      id: '4', 
      name: 'Chicken 65', 
      description: 'Spicy fried chicken appetizer', 
      categoryId: '2', 
      diet: 'non-veg',
      vendorPrices: [
        { vendorId: '1', costPrice: 100, retailPrice: 150 },
      ],
      createdAt: new Date() 
    },
    { 
      id: '5', 
      name: 'Paneer Tikka', 
      description: 'Grilled cottage cheese with spices', 
      categoryId: '2', 
      diet: 'veg',
      vendorPrices: [
        { vendorId: '1', costPrice: 90, retailPrice: 140 },
        { vendorId: '3', costPrice: 85, retailPrice: 140 },
      ],
      createdAt: new Date() 
    },
  ];

  private customers: Customer[] = [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      phone: '555-0123',
      address: '123 Business Park, Mumbai',
      notes: 'Prefers vegetarian options',
      createdAt: new Date('2024-01-15'),
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '555-0456',
      address: '456 Garden Palace, Delhi',
      notes: 'Regular corporate client',
      createdAt: new Date('2024-02-20'),
    },
    {
      id: '3',
      name: 'Raj Patel',
      email: 'raj@example.com',
      phone: '555-0789',
      address: '789 Event Center, Bangalore',
      notes: 'Wedding specialist',
      createdAt: new Date('2024-03-10'),
    },
  ];

  private quotes: Quote[] = [
    {
      id: '1',
      customerId: '1',
      clientName: 'John Doe',
      clientEmail: 'john@example.com',
      clientPhone: '555-0123',
      eventDate: '2024-12-15',
      eventType: 'Corporate Event',
      venueAddress: '123 Business Park, Mumbai',
      guestCount: 50,
      items: [
        { foodItemId: '1', vendorId: '1', quantity: 50 },
        { foodItemId: '4', vendorId: '1', quantity: 50 },
      ],
      status: 'pending',
      notes: 'Please arrange for vegetarian options',
      createdAt: new Date('2024-11-01'),
      updatedAt: new Date('2024-11-01'),
      createdBy: 'staff',
    },
    {
      id: '2',
      customerId: '2',
      clientName: 'Jane Smith',
      clientEmail: 'jane@example.com',
      clientPhone: '555-0456',
      eventDate: '2024-12-20',
      eventType: 'Wedding',
      venueAddress: '456 Garden Palace, Delhi',
      guestCount: 150,
      items: [
        { foodItemId: '2', vendorId: '1', quantity: 150 },
        { foodItemId: '5', vendorId: '3', quantity: 150 },
      ],
      status: 'approved',
      notes: 'Outdoor venue, need delivery by 4 PM',
      createdAt: new Date('2024-11-02'),
      updatedAt: new Date('2024-11-02'),
      createdBy: 'admin',
      approvedAt: new Date('2024-11-03'),
      approvedBy: 'Admin',
    },
  ];

  // Categories
  getCategories(): Category[] {
    return [...this.categories];
  }

  addCategory(category: Omit<Category, 'id' | 'createdAt'>): Category {
    const newCategory: Category = {
      ...category,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    this.categories.push(newCategory);
    return newCategory;
  }

  updateCategory(id: string, updates: Partial<Category>): Category | null {
    const index = this.categories.findIndex(c => c.id === id);
    if (index === -1) return null;
    this.categories[index] = { ...this.categories[index], ...updates };
    return this.categories[index];
  }

  deleteCategory(id: string): boolean {
    const index = this.categories.findIndex(c => c.id === id);
    if (index === -1) return false;
    this.categories.splice(index, 1);
    return true;
  }

  // Vendors
  getVendors(): Vendor[] {
    return [...this.vendors];
  }

  addVendor(vendor: Omit<Vendor, 'id' | 'createdAt'>): Vendor {
    const newVendor: Vendor = {
      ...vendor,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    this.vendors.push(newVendor);
    return newVendor;
  }

  updateVendor(id: string, updates: Partial<Vendor>): Vendor | null {
    const index = this.vendors.findIndex(v => v.id === id);
    if (index === -1) return null;
    this.vendors[index] = { ...this.vendors[index], ...updates };
    return this.vendors[index];
  }

  deleteVendor(id: string): boolean {
    const index = this.vendors.findIndex(v => v.id === id);
    if (index === -1) return false;
    this.vendors.splice(index, 1);
    return true;
  }

  // Food Items
  getFoodItems(): FoodItem[] {
    return [...this.foodItems];
  }

  addFoodItem(item: Omit<FoodItem, 'id' | 'createdAt'>): FoodItem {
    const newItem: FoodItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    this.foodItems.push(newItem);
    return newItem;
  }

  updateFoodItem(id: string, updates: Partial<FoodItem>): FoodItem | null {
    const index = this.foodItems.findIndex(i => i.id === id);
    if (index === -1) return null;
    this.foodItems[index] = { ...this.foodItems[index], ...updates };
    return this.foodItems[index];
  }

  deleteFoodItem(id: string): boolean {
    const index = this.foodItems.findIndex(i => i.id === id);
    if (index === -1) return false;
    this.foodItems.splice(index, 1);
    return true;
  }

  // Quotes
  getQuotes(): Quote[] {
    return [...this.quotes];
  }

  addQuote(quote: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>): Quote {
    const newQuote: Quote = {
      ...quote,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.quotes.push(newQuote);
    return newQuote;
  }

  updateQuote(id: string, updates: Partial<Quote>): Quote | null {
    const index = this.quotes.findIndex(q => q.id === id);
    if (index === -1) return null;
    this.quotes[index] = { ...this.quotes[index], ...updates, updatedAt: new Date() };
    return this.quotes[index];
  }

  deleteQuote(id: string): boolean {
    const index = this.quotes.findIndex(q => q.id === id);
    if (index === -1) return false;
    this.quotes.splice(index, 1);
    return true;
  }

  // Customers
  getCustomers(): Customer[] {
    return [...this.customers];
  }

  addCustomer(customer: Omit<Customer, 'id' | 'createdAt'>): Customer {
    const newCustomer: Customer = {
      ...customer,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    this.customers.push(newCustomer);
    return newCustomer;
  }

  updateCustomer(id: string, updates: Partial<Customer>): Customer | null {
    const index = this.customers.findIndex(c => c.id === id);
    if (index === -1) return null;
    this.customers[index] = { ...this.customers[index], ...updates };
    return this.customers[index];
  }

  deleteCustomer(id: string): boolean {
    const index = this.customers.findIndex(c => c.id === id);
    if (index === -1) return false;
    this.customers.splice(index, 1);
    return true;
  }
}

export const dataStore = new DataStore();

import { useState, useEffect } from 'react';
import { dataStore } from '../lib/store';
import { FoodItem, Category, QuoteItem, Vendor, UserRole, Customer } from '../lib/types';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Plus, Minus, FileText, UserPlus, Search } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Badge } from './ui/badge';

interface QuoteGeneratorProps {
  userRole: UserRole;
}

export function QuoteGenerator({ userRole }: QuoteGeneratorProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedItems, setSelectedItems] = useState<Map<string, { vendorId: string; quantity: number }>>(new Map());
  const [searchTerm, setSearchTerm] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [isNewCustomerDialogOpen, setIsNewCustomerDialogOpen] = useState(false);
  const [newCustomerForm, setNewCustomerForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [clientInfo, setClientInfo] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    eventDate: '',
    eventType: '',
    venueAddress: '',
    guestCount: '',
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setCategories(dataStore.getCategories());
    setFoodItems(dataStore.getFoodItems());
    setVendors(dataStore.getVendors());
    setCustomers(dataStore.getCustomers());
  };

  const selectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setClientInfo({
      ...clientInfo,
      clientName: customer.name,
      clientEmail: customer.email,
      clientPhone: customer.phone,
      venueAddress: customer.address,
    });
    setSearchTerm('');
  };

  const createNewCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const newCustomer = dataStore.addCustomer(newCustomerForm);
    setCustomers(dataStore.getCustomers());
    selectCustomer(newCustomer);
    setIsNewCustomerDialogOpen(false);
    setNewCustomerForm({ name: '', email: '', phone: '', address: '', notes: '' });
    toast.success('Customer created successfully');
  };

  const getItemsByCategory = (categoryId: string) => {
    return foodItems.filter(item => {
      const matchesCategory = item.categoryId === categoryId;
      const matchesSearch = itemSearch === '' || 
        item.name.toLowerCase().includes(itemSearch.toLowerCase()) ||
        item.description.toLowerCase().includes(itemSearch.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  };

  const filteredCategories = categories.filter(cat => {
    if (categorySearch === '') return true;
    return cat.name.toLowerCase().includes(categorySearch.toLowerCase());
  });

  const updateQuantity = (itemId: string, vendorId: string, change: number) => {
    const newMap = new Map(selectedItems);
    const key = `${itemId}`;
    const current = newMap.get(key);
    
    if (!current) {
      if (change > 0) {
        newMap.set(key, { vendorId, quantity: change });
      }
    } else {
      const newQuantity = Math.max(0, current.quantity + change);
      if (newQuantity === 0) {
        newMap.delete(key);
      } else {
        newMap.set(key, { vendorId: current.vendorId, quantity: newQuantity });
      }
    }
    
    setSelectedItems(newMap);
  };

  const setManualQuantity = (itemId: string, vendorId: string, quantity: number) => {
    const newMap = new Map(selectedItems);
    const key = `${itemId}`;
    
    if (quantity <= 0) {
      newMap.delete(key);
    } else {
      newMap.set(key, { vendorId, quantity });
    }
    
    setSelectedItems(newMap);
  };

  const updateVendor = (itemId: string, vendorId: string) => {
    const newMap = new Map(selectedItems);
    const key = `${itemId}`;
    const current = newMap.get(key);
    if (current) {
      newMap.set(key, { ...current, vendorId });
    }
    setSelectedItems(newMap);
  };

  const calculateTotal = () => {
    let totalCost = 0;
    let totalRetail = 0;
    
    selectedItems.forEach((data, itemId) => {
      const item = foodItems.find(i => i.id === itemId);
      if (item) {
        const vendorPrice = item.vendorPrices.find(vp => vp.vendorId === data.vendorId);
        if (vendorPrice) {
          totalCost += vendorPrice.costPrice * data.quantity;
          totalRetail += vendorPrice.retailPrice * data.quantity;
        }
      }
    });
    
    return { totalCost, totalRetail };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedItems.size === 0) {
      toast.error('Please select at least one food item');
      return;
    }

    const items: QuoteItem[] = Array.from(selectedItems.entries()).map(([foodItemId, data]) => ({
      foodItemId,
      vendorId: data.vendorId,
      quantity: data.quantity,
    }));

    // Staff creates quotes with 'pending' status, admin creates with 'draft'
    const quoteStatus = userRole === 'staff' ? 'pending' : 'draft';

    dataStore.addQuote({
      customerId: selectedCustomer?.id,
      ...clientInfo,
      guestCount: parseInt(clientInfo.guestCount),
      items,
      status: quoteStatus,
      createdBy: userRole,
    });

    toast.success(userRole === 'staff' 
      ? 'Quote submitted for admin approval!' 
      : 'Quote created successfully!');
    
    // Reset form
    setClientInfo({
      clientName: '',
      clientEmail: '',
      clientPhone: '',
      eventDate: '',
      eventType: '',
      venueAddress: '',
      guestCount: '',
      notes: '',
    });
    setSelectedItems(new Map());
    setSelectedCustomer(null);
  };

  const getVendorName = (vendorId: string) => {
    return vendors.find(v => v.id === vendorId)?.name || 'Unknown';
  };

  const getPrice = (item: FoodItem, vendorId: string) => {
    const vendorPrice = item.vendorPrices.find(vp => vp.vendorId === vendorId);
    return vendorPrice || null;
  };

  const filteredCustomers = customers.filter(customer =>
    searchTerm === '' ||
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
  );

  const totals = calculateTotal();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-gray-900 mb-2">Generate Quote</h1>
        <p className="text-gray-600">Create a new quote for a client</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Selection */}
            <Card className="p-4 sm:p-6 shadow-sm">
              <h2 className="text-gray-900 mb-4">Customer</h2>
              
              {!selectedCustomer ? (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Search customers by name, email, or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Dialog open={isNewCustomerDialogOpen} onOpenChange={setIsNewCustomerDialogOpen}>
                      <DialogTrigger asChild>
                        <Button type="button" variant="outline">
                          <UserPlus className="w-4 h-4 mr-2" />
                          New
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle>Add New Customer</DialogTitle>
                          <DialogDescription>Create a new customer record</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={createNewCustomer} className="space-y-4">
                          <div>
                            <Label htmlFor="newName">Full Name</Label>
                            <Input
                              id="newName"
                              value={newCustomerForm.name}
                              onChange={(e) => setNewCustomerForm({ ...newCustomerForm, name: e.target.value })}
                              required
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="newEmail">Email</Label>
                              <Input
                                id="newEmail"
                                type="email"
                                value={newCustomerForm.email}
                                onChange={(e) => setNewCustomerForm({ ...newCustomerForm, email: e.target.value })}
                                required
                              />
                            </div>
                            <div>
                              <Label htmlFor="newPhone">Phone</Label>
                              <Input
                                id="newPhone"
                                type="tel"
                                value={newCustomerForm.phone}
                                onChange={(e) => setNewCustomerForm({ ...newCustomerForm, phone: e.target.value })}
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="newAddress">Address</Label>
                            <Textarea
                              id="newAddress"
                              value={newCustomerForm.address}
                              onChange={(e) => setNewCustomerForm({ ...newCustomerForm, address: e.target.value })}
                              rows={2}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="newNotes">Notes</Label>
                            <Textarea
                              id="newNotes"
                              value={newCustomerForm.notes}
                              onChange={(e) => setNewCustomerForm({ ...newCustomerForm, notes: e.target.value })}
                              rows={2}
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setIsNewCustomerDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button type="submit" className="bg-gradient-to-r from-orange-500 to-orange-600">
                              Create Customer
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>

                  {searchTerm && (
                    <div className="border rounded-lg max-h-60 overflow-auto">
                      {filteredCustomers.map((customer) => (
                        <button
                          key={customer.id}
                          type="button"
                          onClick={() => selectCustomer(customer)}
                          className="w-full p-3 text-left hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                        >
                          <p className="text-gray-900">{customer.name}</p>
                          <p className="text-sm text-gray-600">{customer.email} • {customer.phone}</p>
                        </button>
                      ))}
                      {filteredCustomers.length === 0 && (
                        <p className="p-4 text-center text-gray-500">No customers found</p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-900">{selectedCustomer.name}</p>
                      <p className="text-sm text-gray-600">{selectedCustomer.email}</p>
                      <p className="text-sm text-gray-600">{selectedCustomer.phone}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedCustomer(null);
                        setClientInfo({
                          ...clientInfo,
                          clientName: '',
                          clientEmail: '',
                          clientPhone: '',
                          venueAddress: '',
                        });
                      }}
                    >
                      Change
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            {/* Client Information */}
            <Card className="p-4 sm:p-6 shadow-sm">
              <h2 className="text-gray-900 mb-4">Event Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientName">Client Name</Label>
                  <Input
                    id="clientName"
                    value={clientInfo.clientName}
                    onChange={(e) => setClientInfo({ ...clientInfo, clientName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="clientEmail">Email</Label>
                  <Input
                    id="clientEmail"
                    type="email"
                    value={clientInfo.clientEmail}
                    onChange={(e) => setClientInfo({ ...clientInfo, clientEmail: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="clientPhone">Phone</Label>
                  <Input
                    id="clientPhone"
                    type="tel"
                    value={clientInfo.clientPhone}
                    onChange={(e) => setClientInfo({ ...clientInfo, clientPhone: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="eventDate">Event Date</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={clientInfo.eventDate}
                    onChange={(e) => setClientInfo({ ...clientInfo, eventDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="eventType">Event Type</Label>
                  <Select value={clientInfo.eventType} onValueChange={(value) => setClientInfo({ ...clientInfo, eventType: value })} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select event type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Corporate Event">Corporate Event</SelectItem>
                      <SelectItem value="Wedding">Wedding</SelectItem>
                      <SelectItem value="Birthday Party">Birthday Party</SelectItem>
                      <SelectItem value="Conference">Conference</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="guestCount">Guest Count</Label>
                  <Input
                    id="guestCount"
                    type="number"
                    value={clientInfo.guestCount}
                    onChange={(e) => setClientInfo({ ...clientInfo, guestCount: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="mt-4">
                <Label htmlFor="venueAddress">Venue Address</Label>
                <Textarea
                  id="venueAddress"
                  value={clientInfo.venueAddress}
                  onChange={(e) => setClientInfo({ ...clientInfo, venueAddress: e.target.value })}
                  placeholder="Full venue address..."
                  rows={2}
                  required
                />
              </div>
              <div className="mt-4">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={clientInfo.notes}
                  onChange={(e) => setClientInfo({ ...clientInfo, notes: e.target.value })}
                  placeholder="Any special requirements or notes..."
                  rows={3}
                />
              </div>
            </Card>

            {/* Menu Items Selection */}
            <Card className="p-4 sm:p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h2 className="text-gray-900">Select Menu Items</h2>
                <div className="flex gap-2">
                  <Input
                    placeholder="Search categories..."
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    className="w-full sm:w-48"
                  />
                  <Input
                    placeholder="Search items..."
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    className="w-full sm:w-48"
                  />
                </div>
              </div>
              <Accordion type="multiple" className="w-full">
                {filteredCategories.map((category) => {
                  const items = getItemsByCategory(category.id);
                  if (items.length === 0) return null;
                  
                  return (
                    <AccordionItem key={category.id} value={category.id}>
                      <AccordionTrigger>
                        <div className="flex items-center justify-between flex-1 pr-4">
                          <span>{category.name}</span>
                          <Badge variant="secondary">{items.length} items</Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-3 pt-2">
                          {items.map((item) => {
                            const selected = selectedItems.get(item.id);
                            const quantity = selected?.quantity || 0;
                            const selectedVendor = selected?.vendorId || item.vendorPrices[0]?.vendorId || '';
                            const pricing = getPrice(item, selectedVendor);
                            
                            return (
                              <div key={item.id} className="p-3 bg-gradient-to-r from-gray-50 to-white rounded-lg border">
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <p className="text-gray-900">{item.name}</p>
                                      <Badge className={`${
                                        item.diet === 'veg' 
                                          ? 'bg-green-100 text-green-700' 
                                          : 'bg-red-100 text-red-700'
                                      }`}>
                                        {item.diet === 'veg' ? '🟢' : '🔴'}
                                      </Badge>
                                    </div>
                                    <p className="text-sm text-gray-600">{item.description}</p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => updateQuantity(item.id, selectedVendor, -1)}
                                      disabled={quantity === 0}
                                    >
                                      <Minus className="w-4 h-4" />
                                    </Button>
                                    <Input
                                      type="number"
                                      min="0"
                                      value={quantity}
                                      onChange={(e) => {
                                        const val = parseInt(e.target.value) || 0;
                                        setManualQuantity(item.id, selectedVendor, val);
                                      }}
                                      className="w-20 text-center"
                                    />
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => updateQuantity(item.id, selectedVendor, 1)}
                                    >
                                      <Plus className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>
                                {item.vendorPrices.length > 0 && (
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-2">
                                    <Select 
                                      value={selectedVendor} 
                                      onValueChange={(value) => updateVendor(item.id, value)}
                                      disabled={quantity === 0}
                                    >
                                      <SelectTrigger className="w-full sm:w-[200px]">
                                        <SelectValue placeholder="Select vendor" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {item.vendorPrices.map((vp) => (
                                          <SelectItem key={vp.vendorId} value={vp.vendorId}>
                                            {getVendorName(vp.vendorId)}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {pricing && userRole === 'admin' && (
                                      <div className="text-sm">
                                        <span className="text-gray-500 mr-2">Cost: ₹{pricing.costPrice}</span>
                                        <span className="text-gray-900">Retail: ₹{pricing.retailPrice}</span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </Card>
          </div>

          {/* Quote Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-4 sm:p-6 shadow-sm lg:sticky lg:top-6">
              <h2 className="text-gray-900 mb-4">Quote Summary</h2>
              
              <div className="space-y-3 mb-6 max-h-[400px] overflow-auto">
                {Array.from(selectedItems.entries()).map(([itemId, data]) => {
                  const item = foodItems.find(i => i.id === itemId);
                  if (!item) return null;
                  
                  const pricing = getPrice(item, data.vendorId);
                  if (!pricing) return null;
                  
                  return (
                    <div key={itemId} className="space-y-1 pb-2 border-b">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {item.name} × {data.quantity}
                        </span>
                        {userRole !== 'staff' && (
                          <span className="text-gray-900">₹{(pricing.retailPrice * data.quantity).toFixed(2)}</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 ml-2">
                        via {getVendorName(data.vendorId)}
                      </div>
                    </div>
                  );
                })}
                {selectedItems.size === 0 && (
                  <p className="text-sm text-gray-500 text-center py-8">No items selected</p>
                )}
              </div>

              {selectedItems.size > 0 && (
                <div className="border-t pt-4 mb-6 space-y-2">
                  {userRole === 'admin' && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total Cost</span>
                        <span className="text-gray-600">₹{totals.totalCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total Retail</span>
                        <span className="text-gray-900">₹{totals.totalRetail.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-green-600">Profit Margin</span>
                        <span className="text-green-600">₹{(totals.totalRetail - totals.totalCost).toFixed(2)}</span>
                      </div>
                    </>
                  )}
                  {userRole === 'staff' && (
                    <div className="flex justify-between">
                      <span className="text-gray-900">Total Amount</span>
                      <span className="text-gray-900">₹{totals.totalRetail.toFixed(2)}</span>
                    </div>
                  )}
                </div>
              )}

              <Button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/30">
                <FileText className="w-4 h-4 mr-2" />
                {userRole === 'staff' ? 'Submit for Approval' : 'Create Quote'}
              </Button>
              {userRole === 'staff' && (
                <p className="text-xs text-center text-gray-500 mt-2">
                  Quote will be sent to admin for approval
                </p>
              )}
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}

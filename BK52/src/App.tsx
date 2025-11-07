import { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { FoodItemsManager } from './components/FoodItemsManager';
import { CategoriesManager } from './components/CategoriesManager';
import { QuoteGenerator } from './components/QuoteGenerator';
import { QuotesList } from './components/QuotesList';
import { CateringTeamView } from './components/CateringTeamView';
import { VendorsManager } from './components/VendorsManager';
import { CustomersManager } from './components/CustomersManager';
import { Toaster } from './components/ui/sonner';
import { Home, Package, FolderOpen, FileText, Users, Truck, Menu, X, UserCircle } from 'lucide-react';
import { UserRole } from './lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from './components/ui/sheet';
import { Button } from './components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import logo from 'figma:asset/8ba9c93b4117a05c74975d26e97d8b624daa00b6.png';

type View = 'dashboard' | 'categories' | 'food-items' | 'quotes' | 'generate-quote' | 'catering-team' | 'vendors' | 'customers';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>('admin');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { id: 'dashboard' as View, label: 'Dashboard', icon: Home },
    { id: 'customers' as View, label: 'Customers', icon: UserCircle },
    { id: 'categories' as View, label: 'Categories', icon: FolderOpen },
    { id: 'vendors' as View, label: 'Vendors', icon: Truck },
    { id: 'food-items' as View, label: 'Food Items', icon: Package },
    { id: 'quotes' as View, label: 'Quotes', icon: FileText },
    { id: 'generate-quote' as View, label: 'Generate Quote', icon: FileText },
    { id: 'catering-team' as View, label: 'Catering Team', icon: Users },
  ];

  const handleNavigation = (view: View) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-gray-200">
        <img src={logo} alt="Biryani King 52" className="w-32 mx-auto mb-4" />
        <div className="space-y-2">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Current Role</p>
          <Select value={userRole} onValueChange={(value: UserRole) => setUserRole(value)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="staff">Staff</SelectItem>
              <SelectItem value="catering">Catering</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => handleNavigation(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    currentView === item.id
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-72 bg-white border-r border-gray-200 flex-col shadow-sm">
        <SidebarContent />
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40 flex items-center justify-between px-4 shadow-sm">
        <img src={logo} alt="Biryani King 52" className="h-10" />
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation Menu</SheetTitle>
              <SheetDescription>Navigate through the application</SheetDescription>
            </SheetHeader>
            <div className="flex flex-col h-full">
              <SidebarContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto pt-16 lg:pt-0">
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">
          {currentView === 'dashboard' && <Dashboard onNavigate={setCurrentView} />}
          {currentView === 'customers' && <CustomersManager />}
          {currentView === 'categories' && <CategoriesManager />}
          {currentView === 'vendors' && <VendorsManager />}
          {currentView === 'food-items' && <FoodItemsManager userRole={userRole} />}
          {currentView === 'quotes' && <QuotesList userRole={userRole} />}
          {currentView === 'generate-quote' && <QuoteGenerator userRole={userRole} />}
          {currentView === 'catering-team' && <CateringTeamView />}
        </div>
      </div>

      <Toaster />
    </div>
  );
}

import { Quote, FoodItem, Category, Vendor } from '../lib/types';
import { Button } from './ui/button';
import { Printer } from 'lucide-react';
import logo from 'figma:asset/8ba9c93b4117a05c74975d26e97d8b624daa00b6.png';

interface QuotePrintProps {
  quote: Quote;
  foodItems: FoodItem[];
  categories: Category[];
  vendors: Vendor[];
}

export function QuotePrint({ quote, foodItems, categories, vendors }: QuotePrintProps) {
  const handlePrint = () => {
    window.print();
  };

  const getItemsByCategory = () => {
    const categoryMap = new Map<string, { category: Category; items: { item: FoodItem; quantity: number; vendorName: string }[] }>();

    quote.items.forEach((quoteItem) => {
      const foodItem = foodItems.find(f => f.id === quoteItem.foodItemId);
      if (!foodItem) return;

      const category = categories.find(c => c.id === foodItem.categoryId);
      if (!category) return;

      const vendor = vendors.find(v => v.id === quoteItem.vendorId);
      const vendorName = vendor?.name || 'Unknown Vendor';

      if (!categoryMap.has(category.id)) {
        categoryMap.set(category.id, { category, items: [] });
      }

      categoryMap.get(category.id)!.items.push({
        item: foodItem,
        quantity: quoteItem.quantity,
        vendorName,
      });
    });

    return Array.from(categoryMap.values());
  };

  const groupedItems = getItemsByCategory();

  return (
    <div>
      <div className="mb-4 print:hidden">
        <Button onClick={handlePrint} className="bg-orange-600 hover:bg-orange-700">
          <Printer className="w-4 h-4 mr-2" />
          Print Quote
        </Button>
      </div>

      <div className="bg-white p-8 print:p-0" id="printable-quote">
        <div className="mb-8 text-center border-b pb-6">
          <img src={logo} alt="Biryani King 52" className="w-32 mx-auto mb-4" />
          <h1 className="text-3xl text-gray-900 mb-2">Catering Quote</h1>
          <p className="text-gray-600">The Legacy Continues</p>
        </div>

        <div className="mb-8">
          <h2 className="text-xl text-gray-900 mb-4">Event Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Client Name</p>
              <p className="text-gray-900">{quote.clientName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Event Date</p>
              <p className="text-gray-900">{new Date(quote.eventDate).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Event Type</p>
              <p className="text-gray-900">{quote.eventType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Number of Guests</p>
              <p className="text-gray-900">{quote.guestCount}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-600">Venue Address</p>
            <p className="text-gray-900">{quote.venueAddress}</p>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-xl text-gray-900 mb-4">Menu</h2>
          {groupedItems.map(({ category, items }) => (
            <div key={category.id} className="mb-6">
              <h3 className="text-lg text-gray-900 mb-3 border-b pb-2">{category.name}</h3>
              <div className="space-y-2">
                {items.map(({ item, quantity }, index) => (
                  <div key={index} className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.description}</p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-gray-900">Quantity: {quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {quote.notes && (
          <div className="mb-8">
            <h2 className="text-xl text-gray-900 mb-4">Special Instructions</h2>
            <p className="text-gray-700">{quote.notes}</p>
          </div>
        )}

        <div className="border-t pt-6">
          <p className="text-sm text-gray-600 text-center">
            Thank you for choosing Biryani King 52. We look forward to making your event memorable!
          </p>
          <p className="text-sm text-gray-600 text-center mt-2">
            For questions, please contact us at info@biryaniking52.com or (555) 123-4567
          </p>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-quote, #printable-quote * {
            visibility: visible;
          }
          #printable-quote {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

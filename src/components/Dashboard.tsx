import { useEffect, useState } from 'react';
import { Card } from './ui/card';
import { dataStore } from '../lib/store';
import { Quote } from '../lib/types';
import { FileText, CheckCircle, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface DashboardProps {
  onNavigate: (view: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [quotes, setQuotes] = useState<Quote[]>([]);

  useEffect(() => {
    setQuotes(dataStore.getQuotes());
  }, []);

  const stats = {
    total: quotes.length,
    pending: quotes.filter(q => q.status === 'pending').length,
    approved: quotes.filter(q => q.status === 'approved').length,
    inProgress: quotes.filter(q => q.status === 'in-progress').length,
  };

  const statCards = [
    { label: 'Total Quotes', value: stats.total, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50', gradient: 'from-blue-500 to-blue-600' },
    { label: 'Pending Approval', value: stats.pending, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50', gradient: 'from-yellow-500 to-yellow-600' },
    { label: 'Approved', value: stats.approved, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', gradient: 'from-green-500 to-green-600' },
    { label: 'In Progress', value: stats.inProgress, icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50', gradient: 'from-orange-500 to-orange-600' },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to your catering admin dashboard</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-2">{stat.label}</p>
                  <p className="text-3xl text-gray-900">{stat.value}</p>
                </div>
                <div className={`bg-gradient-to-br ${stat.gradient} p-3 rounded-xl shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card className="p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900">Recent Quotes</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('quotes')}>
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="space-y-3">
            {quotes.slice(0, 5).map((quote) => (
              <div key={quote.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg hover:shadow-sm transition-shadow">
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900 truncate">{quote.clientName}</p>
                  <p className="text-sm text-gray-600 truncate">{quote.eventType} - {quote.guestCount} guests</p>
                </div>
                <div className="text-right ml-4 flex-shrink-0">
                  <Badge className={`mb-1 ${
                    quote.status === 'approved' ? 'bg-green-100 text-green-700 hover:bg-green-200' :
                    quote.status === 'pending' ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' :
                    quote.status === 'rejected' ? 'bg-red-100 text-red-700 hover:bg-red-200' :
                    'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>
                    {quote.status}
                  </Badge>
                  <p className="text-xs text-gray-600">{new Date(quote.eventDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
          {quotes.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No quotes yet</p>
              <Button onClick={() => onNavigate('generate-quote')} variant="outline">
                Create Your First Quote
              </Button>
            </div>
          )}
        </Card>

        <Card className="p-6 shadow-sm">
          <h2 className="text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button
              onClick={() => onNavigate('generate-quote')}
              className="w-full p-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/30 hover:shadow-xl text-left group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1">Generate New Quote</p>
                  <p className="text-sm opacity-90">Create a quote for a new client</p>
                </div>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
            <button
              onClick={() => onNavigate('food-items')}
              className="w-full p-4 bg-gradient-to-r from-gray-50 to-gray-100 text-gray-900 rounded-xl hover:from-gray-100 hover:to-gray-200 transition-all border border-gray-200 text-left group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1">Manage Food Items</p>
                  <p className="text-sm text-gray-600">Add or edit menu items</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
            <button
              onClick={() => onNavigate('categories')}
              className="w-full p-4 bg-gradient-to-r from-gray-50 to-gray-100 text-gray-900 rounded-xl hover:from-gray-100 hover:to-gray-200 transition-all border border-gray-200 text-left group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1">Manage Categories</p>
                  <p className="text-sm text-gray-600">Organize your menu</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

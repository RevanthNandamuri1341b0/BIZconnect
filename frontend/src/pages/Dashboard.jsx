import { useEffect, useState } from 'react';
import { Users, Send, MessageSquare, TrendingUp, Smartphone, CheckCircle } from 'lucide-react';
import { useWhatsAppStore } from '../store/whatsappStore';
import api from '../lib/api';

const Dashboard = () => {
  const { connected, qrCode, initialize, fetchStatus } = useWhatsAppStore();
  const [stats, setStats] = useState({
    contacts: 0,
    campaigns: 0,
    messages: 0,
  });
  const [recentCampaigns, setRecentCampaigns] = useState([]);

  useEffect(() => {
    initialize();
    fetchStatus();
    fetchStats();
    fetchRecentCampaigns();
  }, []);

  const fetchStats = async () => {
    try {
      const [contactsRes, campaignsRes] = await Promise.all([
        api.get('/contacts/stats/overview'),
        api.get('/campaigns?status=completed'),
      ]);
      
      const totalMessages = campaignsRes.data.data.reduce(
        (sum, campaign) => sum + campaign.stats.sent,
        0
      );
      
      setStats({
        contacts: contactsRes.data.data.total,
        campaigns: campaignsRes.data.data.length,
        messages: totalMessages,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchRecentCampaigns = async () => {
    try {
      const response = await api.get('/campaigns');
      setRecentCampaigns(response.data.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
    }
  };

  const statCards = [
    { name: 'Total Contacts', value: stats.contacts, icon: Users, color: 'bg-blue-500' },
    { name: 'Campaigns', value: stats.campaigns, icon: Send, color: 'bg-green-500' },
    { name: 'Messages Sent', value: stats.messages, icon: MessageSquare, color: 'bg-purple-500' },
  ];

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      running: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      paused: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || colors.draft;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's an overview of your messaging activity.</p>
      </div>

      {/* WhatsApp Connection Card */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${connected ? 'bg-green-100' : 'bg-gray-100'}`}>
              <Smartphone className={`w-6 h-6 ${connected ? 'text-green-600' : 'text-gray-600'}`} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">WhatsApp Connection</h3>
              <p className={`text-sm ${connected ? 'text-green-600' : 'text-gray-500'}`}>
                {connected ? 'Connected and ready to send messages' : 'Not connected'}
              </p>
            </div>
          </div>
          {connected && (
            <div className="flex items-center space-x-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm font-medium">Active</span>
            </div>
          )}
        </div>
        
        {!connected && qrCode && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 mb-4">Scan this QR code with WhatsApp to connect:</p>
            <img src={qrCode} alt="WhatsApp QR Code" className="mx-auto w-64 h-64" />
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Campaigns */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Campaigns</h3>
        {recentCampaigns.length > 0 ? (
          <div className="space-y-3">
            {recentCampaigns.map((campaign) => (
              <div key={campaign._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">{campaign.name}</h4>
                  <p className="text-sm text-gray-500 mt-1">
                    {campaign.stats.sent} / {campaign.stats.total} messages sent
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                    {campaign.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Send className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No campaigns yet. Create your first campaign to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;


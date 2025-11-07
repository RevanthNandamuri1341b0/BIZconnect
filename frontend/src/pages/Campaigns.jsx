import { useEffect, useState } from 'react';
import { Plus, Play, Pause, Trash2, X, Eye } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import socket from '../lib/socket';

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    message: '',
    template: '',
    contacts: [],
    tags: '',
    delayBetweenMessages: 3000,
  });

  useEffect(() => {
    fetchCampaigns();
    fetchContacts();
    fetchTemplates();
    
    // Listen for campaign progress
    socket.on('campaign:progress', handleCampaignProgress);
    socket.on('campaign:completed', handleCampaignCompleted);
    
    return () => {
      socket.off('campaign:progress');
      socket.off('campaign:completed');
    };
  }, []);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const response = await api.get('/campaigns');
      setCampaigns(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch campaigns');
    } finally {
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    try {
      const response = await api.get('/contacts');
      setContacts(response.data.data);
    } catch (error) {
      console.error('Failed to fetch contacts');
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await api.get('/templates');
      setTemplates(response.data.data);
    } catch (error) {
      console.error('Failed to fetch templates');
    }
  };

  const handleCampaignProgress = (data) => {
    setCampaigns(prev => prev.map(campaign => 
      campaign._id === data.campaignId 
        ? { ...campaign, stats: { ...campaign.stats, sent: campaign.stats.sent + 1 } }
        : campaign
    ));
  };

  const handleCampaignCompleted = (data) => {
    fetchCampaigns();
    toast.success('Campaign completed!');
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        settings: {
          delayBetweenMessages: parseInt(formData.delayBetweenMessages),
          randomizeDelay: true,
        },
      };
      
      // If template selected, use template message
      if (formData.template) {
        const template = templates.find(t => t._id === formData.template);
        data.message = template.message;
      }
      
      await api.post('/campaigns', data);
      toast.success('Campaign created successfully');
      setShowCreateModal(false);
      setFormData({
        name: '',
        description: '',
        message: '',
        template: '',
        contacts: [],
        tags: '',
        delayBetweenMessages: 3000,
      });
      fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create campaign');
    }
  };

  const handleStartCampaign = async (id) => {
    try {
      await api.post(`/campaigns/${id}/start`);
      toast.success('Campaign started');
      fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start campaign');
    }
  };

  const handlePauseCampaign = async (id) => {
    try {
      await api.post(`/campaigns/${id}/pause`);
      toast.success('Campaign paused');
      fetchCampaigns();
    } catch (error) {
      toast.error('Failed to pause campaign');
    }
  };

  const handleDeleteCampaign = async (id) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return;
    
    try {
      await api.delete(`/campaigns/${id}`);
      toast.success('Campaign deleted');
      fetchCampaigns();
    } catch (error) {
      toast.error('Failed to delete campaign');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      scheduled: 'bg-yellow-100 text-yellow-800',
      running: 'bg-blue-100 text-blue-800',
      paused: 'bg-orange-100 text-orange-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || colors.draft;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
          <p className="text-gray-600 mt-1">Create and manage your messaging campaigns</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Create Campaign</span>
        </button>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : campaigns.length > 0 ? (
          campaigns.map((campaign) => (
            <div key={campaign._id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{campaign.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{campaign.description}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                  {campaign.status}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Contacts:</span>
                  <span className="font-medium">{campaign.stats.total}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Sent:</span>
                  <span className="font-medium text-green-600">{campaign.stats.sent}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Failed:</span>
                  <span className="font-medium text-red-600">{campaign.stats.failed}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Pending:</span>
                  <span className="font-medium text-blue-600">{campaign.stats.pending}</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all"
                  style={{ width: `${(campaign.stats.sent / campaign.stats.total) * 100}%` }}
                ></div>
              </div>

              <div className="flex space-x-2">
                {campaign.status === 'draft' && (
                  <button
                    onClick={() => handleStartCampaign(campaign._id)}
                    className="btn btn-primary flex-1 flex items-center justify-center space-x-2"
                  >
                    <Play className="w-4 h-4" />
                    <span>Start</span>
                  </button>
                )}
                {campaign.status === 'running' && (
                  <button
                    onClick={() => handlePauseCampaign(campaign._id)}
                    className="btn btn-secondary flex-1 flex items-center justify-center space-x-2"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </button>
                )}
                {campaign.status === 'paused' && (
                  <button
                    onClick={() => handleStartCampaign(campaign._id)}
                    className="btn btn-primary flex-1 flex items-center justify-center space-x-2"
                  >
                    <Play className="w-4 h-4" />
                    <span>Resume</span>
                  </button>
                )}
                <button
                  onClick={() => handleDeleteCampaign(campaign._id)}
                  className="btn btn-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center py-12 card">
            <p className="text-gray-600">No campaigns yet. Create your first campaign to get started!</p>
          </div>
        )}
      </div>

      {/* Create Campaign Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Create Campaign</h3>
              <button onClick={() => setShowCreateModal(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Campaign Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input"
                  rows={2}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Template (Optional)</label>
                <select
                  value={formData.template}
                  onChange={(e) => setFormData({ ...formData, template: e.target.value })}
                  className="input"
                >
                  <option value="">Select a template</option>
                  {templates.map(template => (
                    <option key={template._id} value={template._id}>{template.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message *</label>
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="input"
                  rows={4}
                  placeholder="Use {{name}}, {{phone}}, {{email}}, {{company}} for personalization"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contacts (select specific contacts or use tags)
                </label>
                <select
                  multiple
                  value={formData.contacts}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    contacts: Array.from(e.target.selectedOptions, option => option.value)
                  })}
                  className="input"
                  size={5}
                >
                  {contacts.map(contact => (
                    <option key={contact._id} value={contact._id}>
                      {contact.name} ({contact.phone})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Or use tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="input"
                  placeholder="customer, vip, leads"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Delay between messages (ms)
                </label>
                <input
                  type="number"
                  value={formData.delayBetweenMessages}
                  onChange={(e) => setFormData({ ...formData, delayBetweenMessages: e.target.value })}
                  className="input"
                  min={1000}
                  step={1000}
                />
              </div>
              <button type="submit" className="w-full btn btn-primary">
                Create Campaign
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Campaigns;


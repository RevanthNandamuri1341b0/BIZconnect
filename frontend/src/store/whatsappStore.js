import { create } from 'zustand';
import api from '../lib/api';
import socket from '../lib/socket';
import toast from 'react-hot-toast';

export const useWhatsAppStore = create((set, get) => ({
  connected: false,
  qrCode: null,
  info: null,

  initialize: () => {
    socket.connect();
    
    socket.on('whatsapp:qr', ({ qr }) => {
      set({ qrCode: qr, connected: false });
    });

    socket.on('whatsapp:ready', (info) => {
      set({ connected: true, qrCode: null, info });
      toast.success('WhatsApp connected successfully!');
    });

    socket.on('whatsapp:disconnected', () => {
      set({ connected: false, qrCode: null, info: null });
      toast.error('WhatsApp disconnected');
    });

    socket.on('whatsapp:auth_failure', () => {
      set({ connected: false, qrCode: null });
      toast.error('WhatsApp authentication failed');
    });
  },

  disconnect: async () => {
    try {
      await api.post('/whatsapp/disconnect');
      set({ connected: false, qrCode: null, info: null });
      toast.success('WhatsApp disconnected');
    } catch (error) {
      toast.error('Failed to disconnect WhatsApp');
    }
  },

  fetchStatus: async () => {
    try {
      const response = await api.get('/whatsapp/status');
      const { connected, qr, info } = response.data.data;
      set({ connected, qrCode: qr, info });
    } catch (error) {
      console.error('Failed to fetch WhatsApp status:', error);
    }
  },
}));


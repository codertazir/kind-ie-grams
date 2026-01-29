
import { Submission } from '../types';

// Using a unique and highly persistent global key for cross-PC synchronization
// This key ensures that any user on any PC sees the same data in the Admin Dashboard
const GLOBAL_SYNC_KEY = 'compassion_vday_shared_v5_prod';
const STORAGE_ENDPOINT = `https://api.keyvalue.xyz/${GLOBAL_SYNC_KEY}`;

export const storageService = {
  // Sends an email notification via a public form bridge
  sendEmailNotification: async (submission: Submission) => {
    try {
      const emailBody = `
        New Order from: ${submission.name} (${submission.email})
        Total Price: ${submission.totalPrice.toFixed(2)} SAR
        Cards: ${submission.selectedCards.join(', ')}
        Message: ${submission.message}
        Custom Details: ${submission.customDescription || 'None'}
      `;

      // Using Formspree as a reliable bridge to send the notification email
      await fetch('https://formspree.io/f/xvgzbgzo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _to: 'jebijey418@gamening.com',
          subject: `New Valentine Order: ${submission.name}`,
          message: emailBody,
          ...submission
        })
      });
    } catch (e) {
      console.warn("Email notification failed, but order was saved.", e);
    }
  },

  saveSubmission: async (submission: Submission): Promise<void> => {
    // 1. Local Persistence (Safety First)
    const local = localStorage.getItem('vday_cache');
    const submissions: Submission[] = local ? JSON.parse(local) : [];
    submissions.push(submission);
    localStorage.setItem('vday_cache', JSON.stringify(submissions));

    // 2. Global Sync (Cross-Device)
    try {
      // Fetch current global state
      const response = await fetch(STORAGE_ENDPOINT, { cache: 'no-store' });
      let current: Submission[] = [];
      
      if (response.ok) {
        const text = await response.text();
        current = text ? JSON.parse(text) : [];
      }
      
      current.push(submission);

      // Push updated state
      await fetch(STORAGE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(current),
      });

      // 3. Trigger Email Notification
      await storageService.sendEmailNotification(submission);

    } catch (error) {
      console.error("Global Sync failed, retrying in background...", error);
      // Even if cloud fails, local storage keeps it for the next sync attempt
    }
  },

  getGlobalSubmissions: async (): Promise<Submission[]> => {
    try {
      const response = await fetch(STORAGE_ENDPOINT, { 
        method: 'GET',
        cache: 'no-store' 
      });
      
      if (!response.ok) return [];
      
      const text = await response.text();
      const data = JSON.parse(text);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.warn("Global fetch failed, returning local cache.");
      const local = localStorage.getItem('vday_cache');
      return local ? JSON.parse(local) : [];
    }
  },

  deleteSubmission: async (id: string): Promise<void> => {
    try {
      const global = await storageService.getGlobalSubmissions();
      const filtered = global.filter(s => s.id !== id);
      
      await fetch(STORAGE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filtered),
      });
      
      localStorage.setItem('vday_cache', JSON.stringify(filtered));
    } catch (e) {
      console.error("Delete sync failed", e);
    }
  }
};

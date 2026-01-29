
export interface Submission {
  id: string;
  name: string;
  email: string;
  selectedCards: string[];
  totalPrice: number;
  message: string;
  customDescription?: string;
  timestamp: number;
  sentiment?: 'positive' | 'neutral' | 'negative';
  summary?: string;
}

export enum ViewMode {
  USER_FORM = 'USER_FORM',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD'
}

export interface FeedbackStats {
  date: string;
  count: number;
}

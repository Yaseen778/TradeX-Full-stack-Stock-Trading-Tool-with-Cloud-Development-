// API Service for TradeX Application
// Centralized API calls for better maintainability

const API_BASE_URL = 'http://localhost:3002';

class ApiService {
  // Holdings API
  static async getHoldings() {
    const response = await fetch(`${API_BASE_URL}/allHoldings`);
    if (!response.ok) throw new Error('Failed to fetch holdings');
    return response.json();
  }

  // Orders API
  static async getOrders() {
    const response = await fetch(`${API_BASE_URL}/allOrders`);
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
  }

  // Positions API
  static async getPositions() {
    const response = await fetch(`${API_BASE_URL}/allPositions`);
    if (!response.ok) throw new Error('Failed to fetch positions');
    return response.json();
  }

  // Watchlist API
  static async getWatchlist() {
    const response = await fetch(`${API_BASE_URL}/watchlist`);
    if (!response.ok) throw new Error('Failed to fetch watchlist');
    return response.json();
  }

  static async addToWatchlist(stockData) {
    const response = await fetch(`${API_BASE_URL}/watchlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(stockData)
    });
    if (!response.ok) throw new Error('Failed to add to watchlist');
    return response.json();
  }

  static async removeFromWatchlist(symbol) {
    const response = await fetch(`${API_BASE_URL}/watchlist/${symbol}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to remove from watchlist');
    return response.json();
  }

  // Trading API
  static async executeTrade(name, qty, price, mode) {
    const response = await fetch(`${API_BASE_URL}/trade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, qty, price, mode })
    });
    if (!response.ok) throw new Error('Failed to execute trade');
    return response.json();
  }

  // Marketplace API
  static async getMarketplaceStocks() {
    const response = await fetch(`${API_BASE_URL}/marketplace/stocks`);
    if (!response.ok) throw new Error('Failed to fetch marketplace stocks');
    return response.json();
  }

  // Database operations
  static async resetDatabase() {
    const response = await fetch(`${API_BASE_URL}/resetDatabase`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to reset database');
    return response.json();
  }

  // Health check
  static async healthCheck() {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) throw new Error('Service unavailable');
    return response.json();
  }
}

export default ApiService;

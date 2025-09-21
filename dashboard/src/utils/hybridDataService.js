// Hybrid Data Service - MongoDB + Future Real-Time API Integration
import axios from 'axios';
import { enhancedHoldingsData, marketIndicesData, portfolioTrendData } from './enhanceHoldingsData';

class HybridDataService {
  constructor() {
    this.baseURL = 'http://localhost:3002';
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
    this.isRealTimeEnabled = false; // Will be true when APIs are added
  }

  // ===== HOLDINGS DATA =====
  
  async getHoldings() {
    try {
      // Check cache first
      const cacheKey = 'holdings';
      const cached = this.getFromCache(cacheKey);
      if (cached) return cached;

      // Fetch from MongoDB
      const response = await axios.get(`${this.baseURL}/allHoldings`);
      let holdings = response.data || [];

      // Enhance with additional market data
      holdings = this.enhanceHoldingsData(holdings);

      // Cache the result
      this.setCache(cacheKey, holdings);
      
      return holdings;
    } catch (error) {
      console.error('Error fetching holdings:', error);
      // Return enhanced fallback data
      return this.enhanceHoldingsData(enhancedHoldingsData);
    }
  }

  enhanceHoldingsData(holdings) {
    return holdings.map(holding => {
      // Find enhanced data for this holding
      const enhanced = enhancedHoldingsData.find(h => h._id === holding._id);
      
      if (enhanced) {
        return {
          ...holding,
          // Add enhanced fields
          fullName: enhanced.fullName,
          sector: enhanced.sector,
          marketCap: enhanced.marketCap,
          volume: enhanced.volume,
          high52Week: enhanced.high52Week,
          low52Week: enhanced.low52Week,
          pe: enhanced.pe,
          dividend: enhanced.dividend,
          lastUpdated: new Date().toISOString(),
          dataSource: 'mongodb',
          isLive: false,
          // Future API fields
          apiSymbol: enhanced.apiSymbol,
          exchange: enhanced.exchange,
          currency: enhanced.currency
        };
      }
      
      // Default enhanced data for new holdings
      return {
        ...holding,
        fullName: holding.name,
        sector: 'Unknown',
        marketCap: 'N/A',
        volume: 'N/A',
        high52Week: holding.price * 1.2,
        low52Week: holding.price * 0.8,
        pe: 'N/A',
        dividend: 'N/A',
        lastUpdated: new Date().toISOString(),
        dataSource: 'mongodb',
        isLive: false,
        apiSymbol: `${holding.name}.NS`,
        exchange: 'NSE',
        currency: 'INR'
      };
    });
  }

  // ===== MARKET DATA =====
  
  async getMarketIndices() {
    try {
      const cacheKey = 'marketIndices';
      const cached = this.getFromCache(cacheKey);
      if (cached) return cached;

      // For now, return enhanced static data
      // Later: Fetch from real-time API
      const marketData = {
        ...marketIndicesData,
        lastUpdated: new Date().toISOString()
      };

      this.setCache(cacheKey, marketData);
      return marketData;
    } catch (error) {
      console.error('Error fetching market indices:', error);
      return marketIndicesData;
    }
  }

  // ===== PORTFOLIO CALCULATIONS =====
  
  calculatePortfolioMetrics(holdings) {
    const portfolioValue = holdings.reduce((sum, holding) => {
      const price = typeof holding.price === 'number' ? holding.price : 0;
      const qty = typeof holding.qty === 'number' ? holding.qty : 0;
      return sum + (price * qty);
    }, 0);

    const investedAmount = holdings.reduce((sum, holding) => {
      const avg = typeof holding.avg === 'number' ? holding.avg : 0;
      const qty = typeof holding.qty === 'number' ? holding.qty : 0;
      return sum + (avg * qty);
    }, 0);

    const todaysPnL = portfolioValue - investedAmount;
    const todaysPnLPercentage = investedAmount > 0 ? 
      ((portfolioValue - investedAmount) / investedAmount) * 100 : 0;

    return {
      portfolioValue,
      investedAmount,
      todaysPnL,
      todaysPnLPercentage,
      totalHoldings: holdings.length,
      lastUpdated: new Date().toISOString(),
      dataSource: 'mongodb',
      isLive: false
    };
  }

  // ===== PIE CHART DATA =====
  
  getPieChartData(holdings) {
    const labels = holdings.map(h => h.name);
    const data = holdings.map(h => {
      const price = typeof h.price === 'number' ? h.price : 0;
      const qty = typeof h.qty === 'number' ? h.qty : 0;
      return price * qty;
    });

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
            '#FF9F40', '#FF6384', '#C9CBCF', '#FF6384', '#36A2EB',
            '#FFCE56', '#4BC0C0', '#9966FF'
          ],
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
      lastUpdated: new Date().toISOString(),
      dataSource: 'mongodb',
      isLive: false
    };
  }

  // ===== PORTFOLIO TREND =====
  
  async getPortfolioTrend() {
    try {
      const cacheKey = 'portfolioTrend';
      const cached = this.getFromCache(cacheKey);
      if (cached) return cached;

      // For now, return empty trend data
      // Later: Fetch from real-time API or calculate from historical data
      const trendData = {
        ...portfolioTrendData,
        lastUpdated: new Date().toISOString()
      };

      this.setCache(cacheKey, trendData);
      return trendData;
    } catch (error) {
      console.error('Error fetching portfolio trend:', error);
      return portfolioTrendData;
    }
  }

  // ===== CACHE MANAGEMENT =====
  
  getFromCache(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  clearCache() {
    this.cache.clear();
  }

  // ===== FUTURE REAL-TIME API INTEGRATION =====
  
  // This will be implemented when real-time APIs are added
  async enableRealTimeData() {
    this.isRealTimeEnabled = true;
    // Implementation for real-time data fetching
    console.log('Real-time data enabled - API integration ready');
  }

  async getLivePrice(symbol) {
    // Placeholder for future real-time price API
    if (this.isRealTimeEnabled) {
      // return await this.fetchLivePriceFromAPI(symbol);
    }
    return null;
  }

  async getLiveMarketIndices() {
    // Placeholder for future real-time market data API
    if (this.isRealTimeEnabled) {
      // return await this.fetchLiveMarketDataFromAPI();
    }
    return null;
  }

  // ===== UTILITY METHODS =====
  
  formatCurrency(value) {
    if (typeof value !== 'number') return '--';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  formatPercentage(value) {
    if (typeof value !== 'number') return '--';
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  }

  formatNumber(value) {
    if (typeof value !== 'number') return '--';
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }
}

// Export singleton instance
export const hybridDataService = new HybridDataService();
export default hybridDataService;


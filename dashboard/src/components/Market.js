import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Box, 
  Typography, 
  Button, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField,
  Avatar,
  Chip,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Skeleton,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from "@mui/material";
import { 
  TrendingUp, 
  TrendingDown,
  AddShoppingCart as AddShoppingCartIcon,
  Search as SearchIcon
} from "@mui/icons-material";
import { 
  safeCurrency, 
  safeText, 
  safeFirstChar, 
  safeNumber, 
  safePercentage,
  safeIsArray,
  safeMap
} from '../utils/safeUtils';

const Market = () => {
  // TODO: Replace with API call to fetch market stocks
  // const fetchMarketStocks = async () => {
  //   try {
  //     const response = await axios.get('http://localhost:3002/api/market/stocks');
  //     return response.data;
  //   } catch (error) {
  //     console.error('Error fetching market stocks:', error);
  //     return [];
  //   }
  // };

  const [marketStocks, setMarketStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showBuyForm, setShowBuyForm] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [tradeForm, setTradeForm] = useState({ qty: 1, price: 0 });
  const [tradeLoading, setTradeLoading] = useState(false);

  // Placeholder market data for now
  const placeholderStocks = [
    { symbol: "RELIANCE", name: "Reliance Industries", price: 2450.50, change: 45.20, changePercent: 1.88, sector: "Oil & Gas" },
    { symbol: "TCS", name: "Tata Consultancy Services", price: 3850.75, change: -12.30, changePercent: -0.32, sector: "IT" },
    { symbol: "HDFC", name: "HDFC Bank", price: 1650.25, change: 28.45, changePercent: 1.75, sector: "Banking" },
    { symbol: "INFY", name: "Infosys", price: 1450.80, change: -8.90, changePercent: -0.61, sector: "IT" },
    { symbol: "ITC", name: "ITC Limited", price: 420.15, change: 5.25, changePercent: 1.27, sector: "FMCG" },
    { symbol: "WIPRO", name: "Wipro Limited", price: 577.75, change: 1.85, changePercent: 0.32, sector: "IT" },
    { symbol: "BHARTIARTL", name: "Bharti Airtel", price: 541.15, change: 15.75, changePercent: 2.99, sector: "Telecom" },
    { symbol: "HINDUNILVR", name: "Hindustan Unilever", price: 2417.40, change: 5.10, changePercent: 0.21, sector: "FMCG" },
    { symbol: "SBIN", name: "State Bank of India", price: 430.20, change: -1.45, changePercent: -0.34, sector: "Banking" },
    { symbol: "TATAPOWER", name: "Tata Power", price: 124.15, change: -0.30, changePercent: -0.24, sector: "Power" }
  ];

  useEffect(() => {
    const loadMarketStocks = async () => {
      try {
        setLoading(true);
        setError("");
        
        // TODO: Replace with actual API call
        // const data = await fetchMarketStocks();
        // setMarketStocks(data);
        
        // For now, use placeholder data
        setTimeout(() => {
          setMarketStocks(placeholderStocks);
          setLoading(false);
        }, 1000);
        
      } catch (err) {
        console.error('Error loading market stocks:', err);
        setError('Failed to load market stocks');
        setLoading(false);
      }
    };

    loadMarketStocks();
  }, []);

  const handleBuy = (stock) => {
    setSelectedStock(stock);
    setTradeForm({ qty: 1, price: stock.price || 0 });
    setShowBuyForm(true);
  };

  const executeTrade = async () => {
    if (!selectedStock || tradeForm.qty <= 0 || tradeForm.price <= 0) {
      setError("Please enter valid quantity and price");
      return;
    }

    try {
      setTradeLoading(true);
      setError("");

      const tradeData = {
        name: selectedStock.name,
        symbol: selectedStock.symbol,
        qty: tradeForm.qty,
        price: tradeForm.price,
        mode: 'BUY',
        timestamp: new Date().toISOString()
      };

      // TODO: Replace with actual API call
      // const response = await axios.post('http://localhost:3002/newOrder', tradeData);
      
      // For now, simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Close form and show success
      setShowBuyForm(false);
      setSelectedStock(null);
      setTradeForm({ qty: 1, price: 0 });
      
      // Show success message
      alert(`Buy order for ${selectedStock.name} executed successfully!`);
      
    } catch (err) {
      console.error('Trade execution error:', err);
      setError(err.response?.data?.message || 'Failed to execute trade');
    } finally {
      setTradeLoading(false);
    }
  };

  // Filter stocks based on search term
  const filteredStocks = safeIsArray(marketStocks) ? marketStocks.filter(stock => 
    safeText(stock.name).toLowerCase().includes(searchTerm.toLowerCase()) ||
    safeText(stock.symbol).toLowerCase().includes(searchTerm.toLowerCase()) ||
    safeText(stock.sector).toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  // Loading state
  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
            Market
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
            Loading market data...
          </Typography>
        </Box>
        
        <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <CardContent sx={{ p: 3 }}>
            <Skeleton variant="text" width={200} height={24} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={500} />
          </CardContent>
        </Card>
      </Box>
    );
  }

  // Error state
  if (error && !marketStocks.length) {
    return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
            Market
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
            Browse and buy stocks
          </Typography>
        </Box>
        
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
        
        <Button 
          variant="contained" 
          onClick={() => window.location.reload()}
          sx={{ borderRadius: 2 }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
          Market ({filteredStocks.length})
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
          Browse and buy stocks
        </Typography>
      </Box>

      {/* Search Bar */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <CardContent sx={{ p: 3 }}>
          <TextField
            fullWidth
            placeholder="Search stocks by name, symbol, or sector..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
            }}
            sx={{ 
              '& .MuiOutlinedInput-root': { 
                borderRadius: 2 
              } 
            }}
          />
        </CardContent>
      </Card>

      {/* Market Stocks Table */}
      <Card sx={{ 
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        }
      }}>
        <CardContent sx={{ p: 0 }}>
          <TableContainer sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ 
                  backgroundColor: '#f8f9fa',
                  '& .MuiTableCell-root': {
                    borderBottom: '2px solid #e0e0e0',
                    fontWeight: 600,
                    color: 'text.primary',
                    fontSize: '0.95rem',
                    padding: '16px'
                  }
                }}>
                  <TableCell>Stock</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Change</TableCell>
                  <TableCell>Sector</TableCell>
                  <TableCell align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {safeMap(filteredStocks, (stock, index) => {
                  const name = safeText(stock.name);
                  const symbol = safeText(stock.symbol);
                  const price = safeNumber(stock.price);
                  const change = safeNumber(stock.change);
                  const changePercent = safeNumber(stock.changePercent);
                  const sector = safeText(stock.sector);
                  const isPositive = change >= 0;

                  return (
                    <TableRow 
                      key={stock.symbol || `${name}-${index}`} 
                      sx={{ 
                        '&:hover': { backgroundColor: '#f9f9f9' },
                        '&:last-child td': { borderBottom: 0 },
                        '& .MuiTableCell-root': {
                          borderBottom: '1px solid #f0f0f0',
                          padding: '12px 16px',
                          fontSize: '0.95rem'
                        }
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ 
                            width: 40, 
                            height: 40, 
                            backgroundColor: 'primary.main',
                            fontSize: '16px',
                            fontWeight: 600,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                          }}>
                            {safeFirstChar(symbol)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {symbol}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {safeCurrency(price)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography 
                            variant="body2" 
                            color={isPositive ? 'success.main' : 'error.main'} 
                            fontWeight={600}
                          >
                            {safeCurrency(change)}
                          </Typography>
                          <Chip 
                            label={safePercentage(changePercent)} 
                            color={isPositive ? 'success' : 'error'} 
                            size="small" 
                            icon={isPositive ? <TrendingUp /> : <TrendingDown />}
                            sx={{ fontSize: '0.75rem', height: 20 }}
                          />
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={sector} 
                          variant="outlined" 
                          size="small"
                          sx={{ fontSize: '0.75rem' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          startIcon={<AddShoppingCartIcon />}
                          onClick={() => handleBuy(stock)}
                          sx={{ 
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: 600
                          }}
                        >
                          Buy
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Empty State */}
      {filteredStocks.length === 0 && !loading && (
        <Card sx={{ 
          borderRadius: 3,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          textAlign: 'center', 
          py: 8, 
          backgroundColor: '#f8f9fa', 
          border: '2px dashed #e0e0e0'
        }}>
          <CardContent>
            <Typography variant="h5" sx={{ mb: 2, color: 'text.secondary' }}>
              No Stocks Found
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Try adjusting your search terms
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Buy Form Modal */}
      <Dialog open={showBuyForm} onClose={() => setShowBuyForm(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Buy {selectedStock?.name}</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            Current Price: {safeCurrency(selectedStock?.price)}
          </Alert>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              fullWidth
              label="Quantity"
              type="number"
              value={tradeForm.qty || ''}
              onChange={(e) => {
                const value = e.target.value;
                setTradeForm({...tradeForm, qty: value === '' ? 0 : Number(value) || 0});
              }}
              inputProps={{ min: 1 }}
              required
            />
            <TextField
              fullWidth
              label="Price"
              type="number"
              value={tradeForm.price || ''}
              onChange={(e) => {
                const value = e.target.value;
                setTradeForm({...tradeForm, price: value === '' ? 0 : Number(value) || 0});
              }}
              inputProps={{ min: 0.01, step: 0.01 }}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowBuyForm(false)} disabled={tradeLoading}>
            Cancel
          </Button>
          <Button 
            onClick={executeTrade} 
            variant="contained"
            color="success"
            disabled={tradeLoading}
            startIcon={tradeLoading ? <CircularProgress size={20} /> : <AddShoppingCartIcon />}
          >
            {tradeLoading ? 'Buying...' : 'Buy'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Market;


import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Card,
  CardContent,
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
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Snackbar
} from "@mui/material";
import {
  DataGrid,
  GridActionsCellItem,
  GridToolbar
} from "@mui/x-data-grid";
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  AccountBalanceWallet,
  AttachMoney,
  ShowChart,
  StarBorder,
  Add as AddIcon
} from "@mui/icons-material";
import { safeCurrency, safeText, safeFirstChar } from '../utils/safeUtils';
import { StockCard } from './ProfessionalCards';

const Marketplace = () => {
  const [marketplaceStocks, setMarketplaceStocks] = useState([]);
  const [holdings, setHoldings] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBuyDialog, setShowBuyDialog] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [buyForm, setBuyForm] = useState({ qty: 1, price: 0 });
  const [buyLoading, setBuyLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Fetch marketplace stocks, holdings, and watchlist
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      
      const [stocksResponse, holdingsResponse, watchlistResponse] = await Promise.all([
        axios.get("http://localhost:3002/marketplace/stocks"),
        axios.get("http://localhost:3002/allHoldings"),
        axios.get("http://localhost:3002/watchlist")
      ]);
      
      // Add unique IDs to marketplace stocks for DataGrid
      const stocksWithIds = (stocksResponse.data || []).map((stock, index) => ({
        ...stock,
        id: stock.symbol || `stock-${index}` // Use symbol as ID or fallback to index
      }));
      
      setMarketplaceStocks(stocksWithIds);
      setHoldings(holdingsResponse.data || []);
      setWatchlist(watchlistResponse.data || []);
    } catch (error) {
      console.error("Failed to fetch marketplace data:", error);
      setError("Failed to load marketplace data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Calculate portfolio metrics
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
  const todaysPnLPercentage = investedAmount > 0 ? ((portfolioValue - investedAmount) / investedAmount) * 100 : 0;

  // Handle buy stock
  const handleBuyStock = (stock) => {
    setSelectedStock(stock);
    setBuyForm({ qty: 1, price: stock.price });
    setShowBuyDialog(true);
  };

  // Handle add to watchlist
  const handleAddToWatchlist = async (stock) => {
    try {
      const response = await axios.post('http://localhost:3002/watchlist', {
        symbol: stock.symbol,
        name: stock.name,
        price: stock.price,
        change: parseFloat(stock.change?.replace(/[+%]/g, '')) || 0,
        changePercent: parseFloat(stock.change?.replace(/[+%]/g, '')) || 0,
        sector: stock.sector || 'General',
        marketCap: stock.marketCap || 'N/A',
        volume: stock.volume || 'N/A',
      });

      setSnackbar({
        open: true,
        message: `${stock.symbol} added to watchlist successfully!`,
        severity: 'success'
      });
      
      // Refresh watchlist
      const watchlistResponse = await axios.get("http://localhost:3002/watchlist");
      setWatchlist(watchlistResponse.data || []);
      
    } catch (error) {
      console.error('Error adding stock to watchlist:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Failed to add stock to watchlist',
        severity: 'error'
      });
    }
  };

  // Handle add to positions
  const handleAddToPositions = async (stock) => {
    try {
      const requestData = {
        name: stock.name,
        product: "CNC",
        qty: 1, // Default to 1 share
        price: stock.price,
        autoBuyEnabled: false,
        autoSellEnabled: false,
        buyTargetPrice: 0,
        sellTargetPrice: 0,
        autoBuyQuantity: 0
      };
      
      const response = await axios.post('http://localhost:3002/addToPositions', requestData);

      setSnackbar({
        open: true,
        message: `${stock.name} added to positions successfully!`,
        severity: 'success'
      });
      
    } catch (error) {
      console.error('Error adding to positions:', error);
      console.error('Error response:', error.response?.data);
      setSnackbar({
        open: true,
        message: `Failed to add ${stock.name} to positions: ${error.response?.data?.message || error.message}`,
        severity: 'error'
      });
    }
  };

  // Check if stock is in watchlist
  const isInWatchlist = (symbol) => {
    return watchlist.some(stock => stock.symbol === symbol);
  };

  const executeBuy = async () => {
    try {
      setBuyLoading(true);
      setError("");
      
      const response = await axios.post("http://localhost:3002/buyStock", {
        symbol: selectedStock.symbol,
        name: selectedStock.name,
        price: buyForm.price,
        qty: buyForm.qty
      });
      
      setSuccessMessage(`Successfully bought ${buyForm.qty} shares of ${selectedStock.name}`);
      setShowBuyDialog(false);
      
      // Refresh data
      await fetchData();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(""), 3000);
      
    } catch (error) {
      console.error("Buy stock error:", error);
      setError(error.response?.data?.message || "Failed to buy stock");
    } finally {
      setBuyLoading(false);
    }
  };

  // DataGrid columns for marketplace stocks
  const columns = [
    {
      field: 'symbol',
      headerName: 'Symbol',
      width: 100,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar
            sx={{
              width: 32,
              height: 32,
              backgroundColor: 'primary.main',
              fontSize: '14px',
              fontWeight: 600
            }}
          >
            {safeFirstChar(params.value)}
          </Avatar>
          <Typography variant="body2" fontWeight={600}>
            {safeText(params.value)}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'name',
      headerName: 'Company',
      width: 200,
      renderCell: (params) => (
        <Typography variant="body2">
          {safeText(params.value)}
        </Typography>
      ),
    },
    {
      field: 'sector',
      headerName: 'Sector',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={safeText(params.value)}
          size="small"
          variant="outlined"
          color="primary"
        />
      ),
    },
    {
      field: 'price',
      headerName: 'Price',
      width: 120,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600}>
          {safeCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'change',
      headerName: 'Change',
      width: 100,
      renderCell: (params) => {
        const change = safeText(params.value);
        const isPositive = change.startsWith('+');
        return (
          <Typography
            variant="body2"
            color={isPositive ? 'success.main' : 'error.main'}
            fontWeight={600}
          >
            {change}
          </Typography>
        );
      },
    },
    {
      field: 'volume',
      headerName: 'Volume',
      width: 100,
      renderCell: (params) => (
        <Typography variant="body2">
          {safeText(params.value)}
        </Typography>
      ),
    },
    {
      field: 'marketCap',
      headerName: 'Market Cap',
      width: 100,
      renderCell: (params) => (
        <Typography variant="body2">
          {safeText(params.value)}
        </Typography>
      ),
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Quick Actions',
      width: 220,
      getActions: (params) => [
        <GridActionsCellItem
          icon={
            <Tooltip title="Buy Stock">
              <ShoppingCart color="primary" />
            </Tooltip>
          }
          label="Buy"
          onClick={() => handleBuyStock(params.row)}
          color="primary"
        />,
        <GridActionsCellItem
          icon={
            <Tooltip title="Add to Watchlist">
              <StarBorder color="warning" />
            </Tooltip>
          }
          label="Add to Watchlist"
          onClick={() => handleAddToWatchlist(params.row)}
          color="warning"
          disabled={isInWatchlist(params.row.symbol)}
        />,
        <GridActionsCellItem
          icon={
            <Tooltip title="Add to Positions">
              <AddIcon color="success" />
            </Tooltip>
          }
          label="Add to Positions"
          onClick={() => handleAddToPositions(params.row)}
          color="success"
        />,
      ],
    },
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700, color: 'text.primary' }}>
        Marketplace
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
          {successMessage}
        </Alert>
      )}

      {/* Portfolio Summary */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="trading-card" sx={{ 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: '1px solid rgba(30, 58, 138, 0.1)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #1e3a8a 0%, #3b82f6 100%)',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: 'primary.main', 
                  mr: 2,
                  width: 52,
                  height: 52,
                  boxShadow: '0 6px 20px rgba(30, 58, 138, 0.3)',
                  border: '2px solid rgba(255,255,255,0.8)'
                }}>
                  <AccountBalanceWallet sx={{ fontSize: 26 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                    Portfolio Value
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                    LIVE
                  </Typography>
                </Box>
              </Box>
              <Typography variant="h4" sx={{ 
                fontWeight: 800, 
                mb: 1, 
                color: 'text.primary',
                fontSize: '2rem',
                fontFamily: 'Inter, sans-serif'
              }}>
                {safeCurrency(portfolioValue)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="trading-card" sx={{ 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: '1px solid rgba(5, 150, 105, 0.1)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #059669 0%, #10b981 100%)',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: 'success.main', 
                  mr: 2,
                  width: 52,
                  height: 52,
                  boxShadow: '0 6px 20px rgba(5, 150, 105, 0.3)',
                  border: '2px solid rgba(255,255,255,0.8)'
                }}>
                  <AttachMoney sx={{ fontSize: 26 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                    Invested Amount
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                    TOTAL
                  </Typography>
                </Box>
              </Box>
              <Typography variant="h4" sx={{ 
                fontWeight: 800, 
                mb: 1, 
                color: 'text.primary',
                fontSize: '2rem',
                fontFamily: 'Inter, sans-serif'
              }}>
                {safeCurrency(investedAmount)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="trading-card" sx={{ 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: `1px solid ${todaysPnL >= 0 ? 'rgba(5, 150, 105, 0.1)' : 'rgba(220, 38, 38, 0.1)'}`,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: todaysPnL >= 0 ? 
                'linear-gradient(90deg, #059669 0%, #10b981 100%)' : 
                'linear-gradient(90deg, #dc2626 0%, #ef4444 100%)',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: todaysPnL >= 0 ? 'success.main' : 'error.main', 
                  mr: 2,
                  width: 52,
                  height: 52,
                  boxShadow: todaysPnL >= 0 ? 
                    '0 6px 20px rgba(5, 150, 105, 0.3)' : 
                    '0 6px 20px rgba(220, 38, 38, 0.3)',
                  border: '2px solid rgba(255,255,255,0.8)'
                }}>
                  <ShowChart sx={{ fontSize: 26 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                    Today's P&L
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                    LIVE
                  </Typography>
                </Box>
              </Box>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 800, 
                  mb: 1,
                  color: todaysPnL >= 0 ? 'success.main' : 'error.main',
                  fontSize: '2rem',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                {safeCurrency(todaysPnL)}
              </Typography>
              <Typography 
                variant="body2" 
                color={todaysPnL >= 0 ? 'success.main' : 'error.main'}
                sx={{ fontWeight: 600, fontSize: '0.875rem' }}
              >
                {typeof todaysPnLPercentage === 'number' ? 
                  `${todaysPnLPercentage >= 0 ? '+' : ''}${todaysPnLPercentage.toFixed(2)}%` : 
                  '--'
                }
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="trading-card" sx={{ 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: '1px solid rgba(156, 163, 175, 0.1)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #9ca3af 0%, #d1d5db 100%)',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: 'grey.500', 
                  mr: 2,
                  width: 52,
                  height: 52,
                  boxShadow: '0 6px 20px rgba(156, 163, 175, 0.3)',
                  border: '2px solid rgba(255,255,255,0.8)'
                }}>
                  <ShoppingCart sx={{ fontSize: 26 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                    Total Holdings
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                    STOCKS
                  </Typography>
                </Box>
              </Box>
              <Typography variant="h4" sx={{ 
                fontWeight: 800, 
                mb: 1, 
                color: 'text.primary',
                fontSize: '2rem',
                fontFamily: 'Inter, sans-serif'
              }}>
                {holdings.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Marketplace Stocks */}
      <Card sx={{ 
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        }
      }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>
            Available Stocks
          </Typography>
          
          {/* Quick Actions Info */}
          <Box sx={{ 
            mb: 2, 
            p: 1.5, 
            backgroundColor: '#f8fafc', 
            borderRadius: 2, 
            border: '1px solid #e5e7eb' 
          }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
              Quick Actions:
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ShoppingCart color="primary" sx={{ fontSize: 20 }} />
                <Typography variant="body2" color="text.secondary">
                  <strong>Buy</strong> - Purchase shares directly
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <StarBorder color="warning" sx={{ fontSize: 20 }} />
                <Typography variant="body2" color="text.secondary">
                  <strong>Watchlist</strong> - Track stocks you're interested in
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AddIcon color="success" sx={{ fontSize: 20 }} />
                <Typography variant="body2" color="text.secondary">
                  <strong>Positions</strong> - Add to auto-trading positions
                </Typography>
              </Box>
            </Box>
          </Box>
          
          <Box sx={{ height: 600, width: '100%' }}>
            <DataGrid
              rows={marketplaceStocks}
              columns={columns}
              getRowId={(row) => row.id || row.symbol}
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 10 },
                },
              }}
              pageSizeOptions={[5, 10, 20]}
              disableRowSelectionOnClick
              slots={{
                toolbar: GridToolbar,
              }}
              sx={{
                border: 'none',
                '& .MuiDataGrid-cell': {
                  borderBottom: '1px solid #f3f4f6',
                },
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: '#f8fafc',
                  borderBottom: '2px solid #e5e7eb',
                },
                '& .MuiDataGrid-row:hover': {
                  backgroundColor: 'rgba(30, 58, 138, 0.02)',
                },
              }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Buy Stock Dialog */}
      <Dialog open={showBuyDialog} onClose={() => setShowBuyDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600, color: 'text.primary' }}>
          Buy Stock - {selectedStock?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Quantity"
              type="number"
              value={buyForm.qty}
              onChange={(e) => setBuyForm({ ...buyForm, qty: parseInt(e.target.value) || 1 })}
              sx={{ mb: 2 }}
              inputProps={{ min: 1 }}
            />
            <TextField
              fullWidth
              label="Price per Share"
              type="number"
              value={buyForm.price}
              onChange={(e) => setBuyForm({ ...buyForm, price: parseFloat(e.target.value) || 0 })}
              sx={{ mb: 2 }}
              inputProps={{ min: 0, step: 0.01 }}
            />
            <Box sx={{ 
              p: 2, 
              backgroundColor: '#f8fafc', 
              borderRadius: 2,
              border: '1px solid #e5e7eb'
            }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Order Summary:
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                Total Amount: {safeCurrency(buyForm.qty * buyForm.price)}
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowBuyDialog(false)}>
            Cancel
          </Button>
          <Button 
            onClick={executeBuy} 
            variant="contained" 
            disabled={buyLoading || buyForm.qty <= 0 || buyForm.price <= 0}
            startIcon={buyLoading ? <CircularProgress size={20} /> : <ShoppingCart />}
          >
            {buyLoading ? 'Buying...' : 'Buy Stock'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Marketplace;

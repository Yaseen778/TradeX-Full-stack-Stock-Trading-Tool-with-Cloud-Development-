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
  Chip,
  Card,
  CardContent,
  Avatar,
  Alert,
  CircularProgress,
  Skeleton,
  IconButton,
  Tooltip,
  Snackbar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemButton,
  Divider,
  Paper,
  Badge
} from "@mui/material";
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  TrendingUp,
  TrendingDown,
  Star,
  StarBorder,
  Refresh,
  ShoppingCart,
  Visibility,
  VisibilityOff,
  AddShoppingCart,
  AttachMoney
} from "@mui/icons-material";
import { 
  safeCurrency, 
  safeText, 
  safeFirstChar, 
  safeNumber, 
  safePercentage,
  safeIsArray
} from '../utils/safeUtils';

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [showPrices, setShowPrices] = useState(true);
  const [newStock, setNewStock] = useState({
    symbol: "",
    name: "",
    price: "",
    change: "",
    changePercent: "",
    sector: "",
  });

  // Fetch watchlist from backend
  const fetchWatchlist = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get('http://localhost:3002/watchlist');
      setWatchlist(response.data || []);
    } catch (err) {
      console.error('Error fetching watchlist:', err);
      setError('Failed to load watchlist');
      setWatchlist([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWatchlist();
  }, []);

  // Add stock to watchlist via API
  const handleAddStock = async () => {
    const symbol = safeText(newStock.symbol);
    const name = safeText(newStock.name);
    const price = parseFloat(newStock.price);
    
    if (!symbol || !name || isNaN(price) || price <= 0) {
      setSnackbar({
        open: true,
        message: 'Please enter valid symbol, name, and price',
        severity: 'error'
      });
      return;
    }

    try {
      const response = await axios.post('http://localhost:3002/watchlist', {
        symbol,
        name,
        price,
        change: parseFloat(newStock.change) || 0,
        changePercent: parseFloat(newStock.changePercent) || 0,
        sector: safeText(newStock.sector) || "General",
      });

      setSnackbar({
        open: true,
        message: 'Stock added to watchlist successfully!',
        severity: 'success'
      });
      
      setNewStock({
        symbol: "",
        name: "",
        price: "",
        change: "",
        changePercent: "",
        sector: "",
      });
      setShowAddDialog(false);
      
      // Refresh watchlist
      await fetchWatchlist();
      
    } catch (error) {
      console.error('Error adding stock to watchlist:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Failed to add stock to watchlist',
        severity: 'error'
      });
    }
  };

  // Remove stock from watchlist via API
  const handleDeleteStock = async (symbol) => {
    try {
      await axios.delete(`http://localhost:3002/watchlist/${symbol}`);
      
      setSnackbar({
        open: true,
        message: 'Stock removed from watchlist successfully!',
        severity: 'success'
      });
      
      // Refresh watchlist
      await fetchWatchlist();
      
    } catch (error) {
      console.error('Error removing stock from watchlist:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Failed to remove stock from watchlist',
        severity: 'error'
      });
    }
  };

  // Quick buy from watchlist
  const handleQuickBuy = async (stock) => {
    try {
      const response = await axios.post('http://localhost:3002/newOrder', {
        name: stock.name,
        qty: 1, // Default 1 share
        price: stock.price,
        mode: 'BUY'
      });

      setSnackbar({
        open: true,
        message: `Bought 1 share of ${stock.symbol} for ₹${stock.price}`,
        severity: 'success'
      });
    } catch (error) {
      console.error('Error buying stock:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Failed to buy stock',
        severity: 'error'
      });
    }
  };

  // Calculate watchlist summary
  const watchlistSummary = watchlist.reduce((acc, stock) => {
    const price = parseFloat(stock.price) || 0;
    const change = parseFloat(stock.change) || 0;
    const changePercent = parseFloat(stock.changePercent) || 0;
    
    acc.totalValue += price;
    acc.totalChange += change;
    acc.gainers += changePercent > 0 ? 1 : 0;
    acc.losers += changePercent < 0 ? 1 : 0;
    
    return acc;
  }, { totalValue: 0, totalChange: 0, gainers: 0, losers: 0 });

  // Loading state
  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Skeleton variant="text" width={200} height={32} sx={{ mb: 1 }} />
          <Skeleton variant="text" width={300} height={20} />
        </Box>
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} variant="rectangular" width={120} height={60} sx={{ borderRadius: 2 }} />
          ))}
        </Box>
        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
          Watchlist
        </Typography>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button 
          variant="outlined" 
          startIcon={<Refresh />}
          onClick={fetchWatchlist}
          size="small"
        >
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
            Watchlist
            <Badge badgeContent={watchlist.length} color="primary" sx={{ ml: 1 }}>
              <Star sx={{ fontSize: 20 }} />
            </Badge>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track your favorite stocks
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title={showPrices ? "Hide Prices" : "Show Prices"}>
            <IconButton
              onClick={() => setShowPrices(!showPrices)}
              size="small"
              sx={{ 
                backgroundColor: showPrices ? 'primary.main' : 'grey.200',
                color: showPrices ? 'white' : 'grey.600',
                '&:hover': {
                  backgroundColor: showPrices ? 'primary.dark' : 'grey.300',
                }
              }}
            >
              {showPrices ? <Visibility /> : <VisibilityOff />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Refresh">
            <IconButton
              onClick={fetchWatchlist}
              disabled={loading}
              size="small"
              sx={{ 
                backgroundColor: 'rgba(30, 58, 138, 0.1)',
                '&:hover': { backgroundColor: 'rgba(30, 58, 138, 0.2)' }
              }}
            >
              <Refresh />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowAddDialog(true)}
            size="small"
            sx={{ borderRadius: 2 }}
          >
            Add Stock
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      {watchlist.length > 0 && (
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Paper sx={{ p: 2, flex: 1, borderRadius: 2, backgroundColor: '#f8fafc' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Total Stocks
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {watchlist.length}
            </Typography>
          </Paper>
          <Paper sx={{ p: 2, flex: 1, borderRadius: 2, backgroundColor: '#f0f9ff' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Gainers
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'success.main' }}>
              {watchlistSummary.gainers}
            </Typography>
          </Paper>
          <Paper sx={{ p: 2, flex: 1, borderRadius: 2, backgroundColor: '#fef2f2' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Losers
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'error.main' }}>
              {watchlistSummary.losers}
            </Typography>
          </Paper>
        </Box>
      )}

      {/* Watchlist Content */}
      {watchlist.length === 0 ? (
        <Paper sx={{ 
          textAlign: 'center', 
          py: 6, 
          backgroundColor: '#f8f9fa',
          border: '2px dashed #e0e0e0',
          borderRadius: 2
        }}>
          <Star sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" sx={{ mb: 1, color: 'text.secondary' }}>
            No Stocks in Watchlist
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Add stocks to track their performance
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowAddDialog(true)}
            size="small"
          >
            Add Your First Stock
          </Button>
        </Paper>
      ) : (
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <List sx={{ p: 0 }}>
            {watchlist.map((stock, index) => {
              const changePercent = parseFloat(stock.changePercent) || 0;
              const isPositive = changePercent >= 0;
              
              return (
                <React.Fragment key={stock._id || stock.symbol}>
                  <ListItem
                    sx={{
                      py: 2,
                      px: 3,
                      '&:hover': {
                        backgroundColor: '#f9f9f9',
                      }
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar
                        sx={{
                          backgroundColor: isPositive ? 'success.light' : 'error.light',
                          color: isPositive ? 'success.dark' : 'error.dark',
                          width: 40,
                          height: 40,
                          fontSize: '16px',
                          fontWeight: 600
                        }}
                      >
                        {safeFirstChar(stock.symbol)}
                      </Avatar>
                    </ListItemAvatar>
                    
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                            {safeText(stock.symbol)}
                          </Typography>
                          <Chip
                            label={safeText(stock.sector)}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '10px', height: 20 }}
                          />
                        </Box>
                      }
                      secondary={
                        <Typography variant="body2" color="text.secondary">
                          {safeText(stock.name)}
                        </Typography>
                      }
                    />
                    
                    {showPrices && (
                      <Box sx={{ textAlign: 'right', mr: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {safeCurrency(stock.price)}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          {isPositive ? <TrendingUp sx={{ fontSize: 14 }} /> : <TrendingDown sx={{ fontSize: 14 }} />}
                          <Typography
                            variant="body2"
                            color={isPositive ? 'success.main' : 'error.main'}
                            sx={{ fontWeight: 600 }}
                          >
                            {safePercentage(changePercent)}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                    
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title="Quick Buy">
                        <IconButton
                          onClick={() => handleQuickBuy(stock)}
                          size="small"
                          sx={{ 
                            color: 'success.main',
                            '&:hover': { backgroundColor: 'success.light', color: 'white' }
                          }}
                        >
                          <AddShoppingCart />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remove">
                        <IconButton
                          onClick={() => handleDeleteStock(stock.symbol)}
                          size="small"
                          sx={{ 
                            color: 'error.main',
                            '&:hover': { backgroundColor: 'error.light', color: 'white' }
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </ListItem>
                  {index < watchlist.length - 1 && <Divider />}
                </React.Fragment>
              );
            })}
          </List>
        </Paper>
      )}

      {/* Add Stock Dialog */}
      <Dialog open={showAddDialog} onClose={() => setShowAddDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Star sx={{ color: 'primary.main' }} />
            Add Stock to Watchlist
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Stock Symbol"
              value={newStock.symbol}
              onChange={(e) => setNewStock({...newStock, symbol: e.target.value.toUpperCase()})}
              placeholder="RELIANCE"
              size="small"
              required
            />
            <TextField
              fullWidth
              label="Company Name"
              value={newStock.name}
              onChange={(e) => setNewStock({...newStock, name: e.target.value})}
              placeholder="Reliance Industries Limited"
              size="small"
              required
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Current Price"
                type="number"
                value={newStock.price || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setNewStock({...newStock, price: value === '' ? '' : value});
                }}
                placeholder="2450.50"
                inputProps={{ min: 0, step: 0.01 }}
                size="small"
                required
              />
              <TextField
                fullWidth
                label="Change %"
                type="number"
                value={newStock.changePercent || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setNewStock({...newStock, changePercent: value === '' ? '' : value});
                }}
                placeholder="1.88"
                inputProps={{ step: 0.01 }}
                size="small"
              />
            </Box>
            <TextField
              fullWidth
              label="Sector"
              value={newStock.sector}
              onChange={(e) => setNewStock({...newStock, sector: e.target.value})}
              placeholder="Oil & Gas"
              size="small"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setShowAddDialog(false)} size="small">
            Cancel
          </Button>
          <Button 
            onClick={handleAddStock} 
            variant="contained"
            disabled={!newStock.symbol || !newStock.name || !newStock.price}
            size="small"
            startIcon={<AddIcon />}
          >
            Add Stock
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

export default Watchlist;


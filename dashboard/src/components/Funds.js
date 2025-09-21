import React, { useState, useEffect } from "react";
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  Container,
  Card,
  CardContent,
  Divider,
  Alert,
  CircularProgress
} from "@mui/material";
import { 
  AccountBalance, 
  TrendingUp, 
  TrendingDown,
  Add as AddIcon,
  Remove as RemoveIcon
} from "@mui/icons-material";

const Funds = () => {
  // TODO: Replace with API call to fetch fund data
  // const fetchFundData = async () => {
  //   try {
  //     const response = await axios.get('http://localhost:3002/api/funds');
  //     return response.data;
  //   } catch (error) {
  //     console.error('Error fetching fund data:', error);
  //     return null;
  //   }
  // };

  const [fundData, setFundData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFundData = async () => {
      try {
        setLoading(true);
        setError("");
        
        // TODO: Replace with actual API call
        // const data = await fetchFundData();
        // setFundData(data);
        
        // For now, simulate empty state
        setTimeout(() => {
          setFundData(null);
          setLoading(false);
        }, 1000);
        
      } catch (err) {
        console.error('Error loading fund data:', err);
        setError('Failed to load fund data');
        setLoading(false);
      }
    };

    loadFundData();
  }, []);

  const formatCurrency = (num) => {
    if (num === null || num === undefined) return '--';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  // Loading state
  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Funds Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Loading fund data...
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
          <CircularProgress />
          <Typography variant="body1" sx={{ ml: 2 }}>
            Loading fund information...
          </Typography>
        </Box>
      </Container>
    );
  }

  // Error state
  if (error) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Funds Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your account balance and margins
          </Typography>
        </Box>
        
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        
        <Button 
          variant="contained" 
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Funds Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your account balance and margins
        </Typography>
      </Box>

      {/* Fund Actions */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3, boxShadow: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Instant, zero-cost fund transfers with UPI
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button 
              variant="contained" 
              color="success"
              startIcon={<AddIcon />}
              sx={{ borderRadius: 2 }}
            >
              Add Funds
            </Button>
            <Button 
              variant="outlined" 
              color="primary"
              startIcon={<RemoveIcon />}
              sx={{ borderRadius: 2 }}
            >
              Withdraw
            </Button>
          </Box>
        </Box>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 3 }}>
        {/* Equity Account */}
        <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccountBalance />
              Equity Account
            </Typography>
            
            {/* Key Metrics */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Available margin</Typography>
                <Typography variant="h6" color="success.main" sx={{ fontWeight: 600 }}>
                  {formatCurrency(fundData?.availableMargin)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Used margin</Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {formatCurrency(fundData?.usedMargin)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Available cash</Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {formatCurrency(fundData?.availableCash)}
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Detailed Breakdown */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>Account Details</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Opening Balance</Typography>
                <Typography variant="body2">{formatCurrency(fundData?.openingBalance)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Payin</Typography>
                <Typography variant="body2">{formatCurrency(fundData?.payin)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">SPAN</Typography>
                <Typography variant="body2">{formatCurrency(fundData?.span)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Delivery margin</Typography>
                <Typography variant="body2">{formatCurrency(fundData?.deliveryMargin)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Exposure</Typography>
                <Typography variant="body2">{formatCurrency(fundData?.exposure)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Options premium</Typography>
                <Typography variant="body2">{formatCurrency(fundData?.optionsPremium)}</Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Collateral */}
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>Collateral</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Liquid funds</Typography>
                <Typography variant="body2">{formatCurrency(fundData?.liquidFunds)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Equity</Typography>
                <Typography variant="body2">{formatCurrency(fundData?.equity)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>Total Collateral</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(fundData?.totalCollateral)}</Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Commodity Account */}
        <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
          <CardContent sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Commodity Account
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              You don't have a commodity account
            </Typography>
            <Button 
              variant="contained" 
              color="primary"
              sx={{ borderRadius: 2 }}
            >
              Open Account
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default Funds;

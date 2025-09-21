import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Box, 
  Drawer, 
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme,
  useMediaQuery
} from "@mui/material";
import { 
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  AccountBalanceWallet as HoldingsIcon,
  ShoppingCart as OrdersIcon,
  TrendingUp as PositionsIcon,
  WatchLater as WatchlistIcon,
  Store as MarketIcon,
  Logout as LogoutIcon,
  AccountCircle as ProfileIcon,
  ChevronLeft as ChevronLeftIcon,
  ShowChart as ChartsIcon
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { GeneralContextProvider } from "./GeneralContext";
import { hybridDataService } from "../utils/hybridDataService";

const drawerWidth = 280;

const DashboardLayout = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [marketData, setMarketData] = useState({
    nifty50: { value: 0, change: 0, changePercent: 0 },
    sensex: { value: 0, change: 0, changePercent: 0 }
  });

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    // Add logout logic here
    localStorage.removeItem('token');
    navigate('/login');
    handleProfileMenuClose();
  };

  // Fetch market data using hybrid service
  const fetchMarketData = async () => {
    try {
      const marketIndices = await hybridDataService.getMarketIndices();
      setMarketData(marketIndices);
    } catch (error) {
      console.error('Failed to fetch market data:', error);
      // Keep default values on error
    }
  };

  useEffect(() => {
    fetchMarketData();
  }, []);

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Marketplace', icon: <MarketIcon />, path: '/marketplace' },
    { text: 'Holdings', icon: <HoldingsIcon />, path: '/holdings' },
    { text: 'Orders', icon: <OrdersIcon />, path: '/orders' },
    { text: 'Positions', icon: <PositionsIcon />, path: '/positions' },
    { text: 'Watchlist', icon: <WatchlistIcon />, path: '/watchlist' },
    { text: 'Charts', icon: <ChartsIcon />, path: '/charts' },
  ];

  const drawer = (
    <Box sx={{ 
      height: '100%', 
      background: 'linear-gradient(180deg, #1e3a8a 0%, #1e40af 100%)',
      position: 'relative'
    }}>
      <Toolbar sx={{ py: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ 
            bgcolor: 'rgba(255,255,255,0.2)', 
            width: 40, 
            height: 40,
            border: '2px solid rgba(255,255,255,0.3)',
            fontSize: '18px',
            fontWeight: 700
          }}>
            T
          </Avatar>
          <Box>
            <Typography variant="h6" noWrap component="div" sx={{ 
              fontWeight: 800, 
              color: 'white',
              fontSize: '1.25rem'
            }}>
              TradeX
            </Typography>
          </Box>
              </Box>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
      <List sx={{ px: 1, py: 2 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => {
                navigate(item.path);
                if (isMobile) {
                  setMobileOpen(false);
                }
              }}
              sx={{
                mx: 1,
                borderRadius: 3,
                py: 1.5,
                px: 2,
                transition: 'all 0.2s ease-in-out',
                '&.Mui-selected': {
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.2)',
                  },
                },
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  color: 'white',
                },
                color: 'rgba(255,255,255,0.8)',
              }}
            >
              <ListItemIcon sx={{ 
                color: 'inherit',
                minWidth: 40,
                '& .MuiSvgIcon-root': {
                  fontSize: '1.25rem'
                }
              }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                primaryTypographyProps={{
                  fontSize: '0.875rem',
                  fontWeight: 600
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      
      {/* Market Status Indicator */}
      <Box sx={{ 
        position: 'absolute', 
        bottom: 20, 
        left: 20, 
        right: 20,
        p: 2,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 2,
        border: '1px solid rgba(255,255,255,0.2)',
        backdropFilter: 'blur(10px)'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
            Market Status
          </Typography>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 0.5 
          }}>
            <Box sx={{ 
              width: 8, 
              height: 8, 
              borderRadius: '50%', 
              backgroundColor: '#10b981',
              animation: 'pulse 2s infinite'
            }} />
            <Typography variant="caption" sx={{ 
              color: '#10b981',
              fontWeight: 600,
              fontSize: '0.75rem'
            }}>
              OPEN
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          backgroundColor: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          color: 'text.primary',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          borderBottom: '1px solid rgba(0,0,0,0.05)',
        }}
      >
        <Toolbar sx={{ py: 1 }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', gap: 3 }}>
            <Typography variant="h6" noWrap component="div" sx={{ 
              fontWeight: 700,
              fontSize: '1.25rem',
              color: 'text.primary'
            }}>
              Trading Dashboard
            </Typography>
            
            {/* Live Market Data */}
            <Box sx={{ 
              display: { xs: 'none', sm: 'flex' }, 
              alignItems: 'center', 
              gap: 3,
              ml: 'auto'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  NIFTY 50
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {hybridDataService.formatNumber(marketData.nifty50.value)}
                </Typography>
                <Typography variant="caption" sx={{ 
                  color: marketData.nifty50.change >= 0 ? 'success.main' : 'error.main', 
                  fontWeight: 600 
                }}>
                  {hybridDataService.formatPercentage(marketData.nifty50.changePercent)}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  SENSEX
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {hybridDataService.formatNumber(marketData.sensex.value)}
                </Typography>
                <Typography variant="caption" sx={{ 
                  color: marketData.sensex.change >= 0 ? 'success.main' : 'error.main', 
                  fontWeight: 600 
                }}>
                  {hybridDataService.formatPercentage(marketData.sensex.changePercent)}
                </Typography>
              </Box>
            </Box>
          </Box>
          
          <IconButton
            size="large"
            edge="end"
            aria-label="account of current user"
            aria-controls="profile-menu"
            aria-haspopup="true"
            onClick={handleProfileMenuOpen}
            color="inherit"
            sx={{ ml: 2 }}
          >
            <Avatar sx={{ 
              width: 36, 
              height: 36, 
              bgcolor: 'primary.main',
              border: '2px solid rgba(30, 58, 138, 0.1)',
              fontSize: '16px',
              fontWeight: 600
            }}>
              U
            </Avatar>
          </IconButton>
          
          <Menu
            id="profile-menu"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleProfileMenuClose}
          >
            <MenuItem onClick={handleProfileMenuClose}>
              <ListItemIcon>
                <ProfileIcon fontSize="small" />
              </ListItemIcon>
              Profile
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: '64px',
          backgroundColor: '#f5f5f5',
          minHeight: 'calc(100vh - 64px)',
        }}
      >
        <GeneralContextProvider>
          {children}
        </GeneralContextProvider>
      </Box>
    </Box>
  );
};

export default DashboardLayout;

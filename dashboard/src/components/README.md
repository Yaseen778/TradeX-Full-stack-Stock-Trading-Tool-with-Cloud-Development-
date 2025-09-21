# TradeX Components

This directory contains all the React components for the TradeX stock trading simulation platform.

## Component Structure

### Core Components
- **Dashboard.js** - Main routing component
- **DashboardLayout.js** - Layout wrapper with sidebar and navigation
- **Summary.js** - Dashboard overview with portfolio metrics and charts

### Trading Components
- **Marketplace.js** - Stock marketplace for buying/selling
- **Holdings.js** - Portfolio holdings management
- **Orders.js** - Order history and transaction records
- **Positions.js** - Intraday positions tracking
- **Watchlist.js** - Stock watchlist management

### Authentication Components
- **Login.js** - User login form
- **Register.js** - User registration form
- **ForgotPassword.js** - Password reset request
- **ResetPassword.js** - Password reset form

### Analytics Components
- **Charts.js** - Portfolio analytics and charts
- **Funds.js** - Funds management (placeholder)

## Development Notes

### State Management
- Each component manages its own local state
- API calls are centralized in `services/apiService.js`
- Custom hooks in `hooks/useApiData.js` provide reusable data fetching logic

### Performance Optimizations
- Components use React.memo where appropriate
- Data fetching includes automatic refresh intervals
- Duplicate data removal to prevent UI inconsistencies

### Error Handling
- All API calls include proper error handling
- Loading states provide user feedback
- Fallback UI for empty states

## Future Enhancements
- Implement Redux for global state management
- Add real-time WebSocket connections
- Implement advanced charting features
- Add mobile-responsive optimizations

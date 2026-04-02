import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/authContext';
import { doSignOut } from '../firebase/auth';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Menu,
  MenuItem,
  IconButton,
  useMediaQuery,
  useTheme,
  Box
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';

const Header = () => {
  const navigate = useNavigate();
  const { userLoggedIn } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleMenuClick = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const accentButton = {
    backgroundColor: '#DE9151',
    color: '#2E2E3A',
    fontWeight: 'bold',
    borderRadius: '10px',
    padding: '6px 16px',
    textTransform: 'none',
    '&:hover': {
      backgroundColor: '#BC5D2E',
      color: 'white',
    },
  };

  const navButton = {
    color: '#BBB8B2',
    fontSize: '1rem',
    textTransform: 'none',
    '&:hover': {
      color: '#DE9151',
    },
  };

  return (
    <AppBar
      position="fixed"
      elevation={4}
      sx={{
        backgroundColor: 'rgba(46,46,58,0.92)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <Toolbar sx={{ display: 'flex', alignItems: 'center' }}>
        
        {/* Left Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <img
            src="missedShot.gif"
            alt="Logo"
            style={{ width: 42, height: 42, marginRight: 12 }}
          />

          <Typography
            variant="h6"
            sx={{
              fontWeight: '700',
              fontSize: '1.45rem',
              letterSpacing: '0.5px',
              color: '#BBB8B2',
            }}
          >
            <Link
              to={userLoggedIn ? '/home' : '/'}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {userLoggedIn ? 'Home' : 'Free Throw Tracker'}
            </Link>
          </Typography>
        </Box>

        {/* Desktop Navigation */}
        {!isMobile && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {userLoggedIn ? (
              <>
                <Button component={Link} to="/addFTSession" sx={navButton}>Add</Button>
                <Button component={Link} to="/FTLog" sx={navButton}>Log</Button>
                <Button component={Link} to="/leaderboard" sx={navButton}>Leaderboard</Button>
                <Button component={Link} to="/FTSummary" sx={navButton}>Statistics</Button>

                <Button
                  sx={accentButton}
                  onClick={() => {
                    doSignOut().then(() => navigate('/login'));
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button component={Link} to="/login" sx={accentButton}>Log In</Button>
                <Button component={Link} to="/register" sx={accentButton}>Register</Button>
              </>
            )}
          </Box>
        )}

        {/* Mobile Menu */}
        {isMobile && (
          <>
            <IconButton color="inherit" onClick={handleMenuClick}>
              <MenuIcon sx={{ color: '#DE9151' }} />
            </IconButton>

            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
              {userLoggedIn ? (
                <>
                  <MenuItem onClick={handleMenuClose}>
                    <Link to="/addFTSession" style={{ textDecoration: 'none', color: '#2E2E3A' }}>Add</Link>
                  </MenuItem>
                  <MenuItem onClick={handleMenuClose}>
                    <Link to="/FTLog" style={{ textDecoration: 'none', color: '#2E2E3A' }}>Log</Link>
                  </MenuItem>
                  <MenuItem onClick={handleMenuClose}>
                    <Link to="/leaderboard" style={{ textDecoration: 'none', color: '#2E2E3A' }}>Leaderboard</Link>
                  </MenuItem>
                  <MenuItem onClick={handleMenuClose}>
                    <Link to="/FTSummary" style={{ textDecoration: 'none', color: '#2E2E3A' }}>Statistics</Link>
                  </MenuItem>

                  <MenuItem
                    onClick={() => {
                      doSignOut().then(() => navigate('/login'));
                    }}
                    sx={{ color: '#F34213', fontWeight: 'bold' }}
                  >
                    Logout
                  </MenuItem>
                </>
              ) : (
                <>
                  <MenuItem onClick={handleMenuClose}>
                    <Link to="/login" style={{ textDecoration: 'none', color: '#2E2E3A' }}>Log In</Link>
                  </MenuItem>
                  <MenuItem onClick={handleMenuClose}>
                    <Link to="/register" style={{ textDecoration: 'none', color: '#2E2E3A' }}>Register</Link>
                  </MenuItem>
                </>
              )}
            </Menu>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;

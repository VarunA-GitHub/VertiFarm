import { Link as RouterLink } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import { IconMenu2 } from '@tabler/icons-react';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import { useTheme } from '@mui/material/styles';
import { useAuth } from 'contexts/AuthContext';

// project imports
// import Logo from 'ui-component/Logo';

// ==============================|| MAIN LOGO ||============================== //

export default function LogoSection() {
  const theme = useTheme();
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;
  const { currentUser } = useAuth();

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', height: 48 }}>
      <Box
        component={RouterLink}
        to="/"
        aria-label="theme-logo"
        sx={{
          display: 'flex',
          alignItems: 'center',
          textDecoration: 'none',
          userSelect: 'none',
          height: 48
        }}
      >
        <Typography
          fontWeight={900}
          sx={{
            fontSize: '1.25rem',
            letterSpacing: 4,
            color: 'primary.main',
            textShadow: '1px 2px 8px rgba(56,142,60,0.10)',
            fontFamily: 'Montserrat, Roboto, Arial, sans-serif',
            textTransform: 'uppercase',
            lineHeight: 1.1,
            whiteSpace: 'nowrap',
            display: 'inline-block',
            pr: 2
          }}
        >
          VERTI FARM
        </Typography>
      </Box>
      <Avatar
        variant="rounded"
        sx={{
          ...theme.typography.commonAvatar,
          ...theme.typography.mediumAvatar,
          overflow: 'hidden',
          transition: 'all .2s ease-in-out',
          bgcolor: 'secondary.light',
          color: 'secondary.dark',
          '&:hover': {
            bgcolor: 'secondary.dark',
            color: 'secondary.light'
          },
          cursor: 'pointer',
          ml: 1
        }}
        onClick={() => handlerDrawerOpen(!drawerOpen)}
        color="inherit"
      >
        <IconMenu2 stroke={1.5} size="20px" />
      </Avatar>
    </Box>
  );
}

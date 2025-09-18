import { useState, useRef, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Popper from '@mui/material/Popper';
import Paper from '@mui/material/Paper';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import MainCard from 'ui-component/cards/MainCard';
import Transitions from 'ui-component/extended/Transitions';
import { IconBell, IconAlertCircle, IconAlertTriangle, IconInfoCircle, IconX } from '@tabler/icons-react';

// Mock alerts data (copied from AlertsNotifications)
const alerts = [
  {
    id: 1,
    type: 'error',
    message: 'Temperature exceeded threshold (28°C)',
    timestamp: '2024-03-15 14:30:00',
    sensor: 'Temperature Sensor 1',
    status: 'active'
  },
  {
    id: 2,
    type: 'warning',
    message: 'Low soil moisture detected (35%)',
    timestamp: '2024-03-15 14:25:00',
    sensor: 'Soil Moisture Sensor 2',
    status: 'active'
  },
  {
    id: 3,
    type: 'info',
    message: 'Water pump maintenance due in 2 days',
    timestamp: '2024-03-15 14:20:00',
    sensor: 'System',
    status: 'active'
  },
  {
    id: 4,
    type: 'error',
    message: 'Light intensity below threshold (500 lux)',
    timestamp: '2024-03-15 14:15:00',
    sensor: 'Light Sensor 1',
    status: 'resolved'
  }
];

const getAlertIcon = (type) => {
  switch (type) {
    case 'error':
      return <IconAlertCircle size={24} color="#d32f2f" />;
    case 'warning':
      return <IconAlertTriangle size={24} color="#ed6c02" />;
    case 'info':
      return <IconInfoCircle size={24} color="#0288d1" />;
    default:
      return <IconInfoCircle size={24} color="#0288d1" />;
  }
};

const getAlertColor = (type) => {
  switch (type) {
    case 'error':
      return 'error';
    case 'warning':
      return 'warning';
    case 'info':
      return 'info';
    default:
      return 'info';
  }
};

export default function NotificationSection() {
  const theme = useTheme();
  const downMD = useMediaQuery(theme.breakpoints.down('md'));
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setOpen(false);
  };

  const prevOpen = useRef(open);
  useEffect(() => {
    if (prevOpen.current === true && open === false) {
      anchorRef.current.focus();
    }
    prevOpen.current = open;
  }, [open]);

  return (
    <>
      <Box sx={{ ml: 2 }}>
        <Avatar
          variant="rounded"
          sx={{
            ...theme.typography.commonAvatar,
            ...theme.typography.mediumAvatar,
            transition: 'all .2s ease-in-out',
            bgcolor: 'secondary.light',
            color: 'secondary.dark',
            '&[aria-controls="menu-list-grow"],&:hover': {
              bgcolor: 'secondary.dark',
              color: 'secondary.light'
            }
          }}
          ref={anchorRef}
          aria-controls={open ? 'menu-list-grow' : undefined}
          aria-haspopup="true"
          onClick={handleToggle}
          color="inherit"
        >
          <IconBell stroke={1.5} size="20px" />
        </Avatar>
      </Box>
      <Popper
        placement={downMD ? 'bottom' : 'bottom-end'}
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [downMD ? 5 : 0, 20]
            }
          }
        ]}
      >
        {({ TransitionProps }) => (
          <ClickAwayListener onClickAway={handleClose}>
            <Transitions position={downMD ? 'top' : 'top-right'} in={open} {...TransitionProps}>
              <Paper>
                {open && (
                  <MainCard border={false} elevation={16} content={false} boxShadow shadow={theme.shadows[16]}>
                    <Grid container direction="column" spacing={2}>
                      <Grid item xs={12}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" p={2}>
                          <Typography variant="subtitle1">Active Alerts</Typography>
                          <Chip
                            label={`${alerts.filter(a => a.status === 'active').length} Active`}
                            color="error"
                            size="small"
                          />
                        </Box>
                        <List>
                          {alerts
                            .filter(alert => alert.status === 'active')
                            .map(alert => (
                              <ListItem
                                key={alert.id}
                                sx={{
                                  bgcolor: `${getAlertColor(alert.type)}.lighter`,
                                  borderRadius: 1,
                                  mb: 1
                                }}
                              >
                                <ListItemIcon>{getAlertIcon(alert.type)}</ListItemIcon>
                                <ListItemText
                                  primary={alert.message}
                                  secondary={
                                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <Typography variant="caption" color="textSecondary">
                                        {alert.timestamp}
                                      </Typography>
                                      <Typography variant="caption" color="textSecondary">
                                        • {alert.sensor}
                                      </Typography>
                                    </Box>
                                  }
                                />
                                <IconButton size="small" color="inherit">
                                  <IconX size={20} />
                                </IconButton>
                              </ListItem>
                            ))}
                        </List>
                      </Grid>
                    </Grid>
                  </MainCard>
                )}
              </Paper>
            </Transitions>
          </ClickAwayListener>
        )}
      </Popper>
    </>
  );
}

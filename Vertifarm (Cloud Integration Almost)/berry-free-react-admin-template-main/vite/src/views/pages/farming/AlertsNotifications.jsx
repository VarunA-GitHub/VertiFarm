import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Button,
  Alert,
  LinearProgress,
  Divider
} from '@mui/material';
import { 
  IconAlertCircle, 
  IconAlertTriangle, 
  IconInfoCircle, 
  IconX, 
  IconRefresh,
  IconTrash,
  IconCheckCircle
} from '@tabler/icons-react';
import { useAlertContext } from '../../../contexts/AlertContext';

const getAlertIcon = (type) => {
  switch (type) {
    case 'critical':
      return <IconAlertCircle size={24} color="#d32f2f" />;
    case 'warning':
      return <IconAlertTriangle size={24} color="#ed6c02" />;
    case 'info':
      return <IconInfoCircle size={24} color="#0288d1" />;
    case 'success':
      return <IconCheckCircle size={24} color="#2e7d32" />;
    default:
      return <IconInfoCircle size={24} color="#0288d1" />;
  }
};

const getAlertColor = (type) => {
  switch (type) {
    case 'critical':
      return 'error';
    case 'warning':
      return 'warning';
    case 'info':
      return 'info';
    case 'success':
      return 'success';
    default:
      return 'info';
  }
};

const AlertsNotifications = () => {
  const { 
    alerts, 
    loading, 
    error,
    resolveAlert, 
    deleteAlert, 
    clearResolvedAlerts, 
    refreshAlerts 
  } = useAlertContext();
  
  const activeAlerts = alerts.filter(a => a.status === 'active');
  const resolvedAlerts = alerts.filter(a => a.status === 'resolved');

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress sx={{ mb: 2 }} />
        <Typography>Loading alerts...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h2" gutterBottom>
          Alerts & Notifications
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<IconRefresh />}
            onClick={refreshAlerts}
            disabled={loading}
          >
            Refresh
          </Button>
          {resolvedAlerts.length > 0 && (
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<IconTrash />}
              onClick={clearResolvedAlerts}
              disabled={loading}
            >
              Clear Resolved
            </Button>
          )}
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Active Alerts</Typography>
                <Chip
                  label={`${activeAlerts.length} Active`}
                  color="error"
                  size="small"
                />
              </Box>
              
              {activeAlerts.length === 0 ? (
                <Typography color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                  No active alerts
                </Typography>
              ) : (
                <List>
                  {activeAlerts.map(alert => (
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
                          <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Typography variant="caption" color="textSecondary">
                              {new Date(alert.timestamp?.seconds ? alert.timestamp.seconds * 1000 : alert.timestamp).toLocaleString()}
                            </Typography>
                            {alert.pot && (
                              <Typography variant="caption" color="textSecondary">
                                • {alert.pot}
                              </Typography>
                            )}
                            {alert.sensor && (
                              <Typography variant="caption" color="textSecondary">
                                • {alert.sensor}
                              </Typography>
                            )}
                            {alert.value && (
                              <Typography variant="caption" color="textSecondary">
                                • Value: {alert.value}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                      <Box display="flex" gap={1}>
                        <IconButton 
                          size="small" 
                          color="success" 
                          onClick={() => resolveAlert(alert.id)}
                          title="Resolve Alert"
                        >
                          <IconCheckCircle size={20} />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          color="error" 
                          onClick={() => deleteAlert(alert.id)}
                          title="Delete Alert"
                        >
                          <IconTrash size={20} />
                        </IconButton>
                      </Box>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Resolved Alerts</Typography>
                <Chip
                  label={`${resolvedAlerts.length} Resolved`}
                  color="success"
                  size="small"
                />
              </Box>
              
              {resolvedAlerts.length === 0 ? (
                <Typography color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                  No resolved alerts
                </Typography>
              ) : (
                <List>
                  {resolvedAlerts.map(alert => (
                    <ListItem
                      key={alert.id}
                      sx={{
                        bgcolor: 'grey.100',
                        borderRadius: 1,
                        mb: 1
                      }}
                    >
                      <ListItemIcon>{getAlertIcon(alert.type)}</ListItemIcon>
                      <ListItemText
                        primary={alert.message}
                        secondary={
                          <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Typography variant="caption" color="textSecondary">
                              {new Date(alert.timestamp?.seconds ? alert.timestamp.seconds * 1000 : alert.timestamp).toLocaleString()}
                            </Typography>
                            {alert.resolvedAt && (
                              <Typography variant="caption" color="textSecondary">
                                • Resolved: {new Date(alert.resolvedAt?.seconds ? alert.resolvedAt.seconds * 1000 : alert.resolvedAt).toLocaleString()}
                              </Typography>
                            )}
                            {alert.pot && (
                              <Typography variant="caption" color="textSecondary">
                                • {alert.pot}
                              </Typography>
                            )}
                            {alert.sensor && (
                              <Typography variant="caption" color="textSecondary">
                                • {alert.sensor}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AlertsNotifications; 
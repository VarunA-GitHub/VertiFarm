import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { Box, Typography, Button } from '@mui/material';
import { IconHome } from '@tabler/icons-react';
import { Link } from 'react-router-dom';

// ==============================|| ELEMENT ERROR - COMMON ||============================== //

export default function ErrorBoundary() {
  const error = useRouteError();

  let errorMessage = 'An unexpected error occurred';
  let errorDetails = '';

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      errorMessage = 'Error 404 - Page Not Found';
      errorDetails = 'The page you are looking for does not exist.';
    } else if (error.status === 401) {
      errorMessage = 'Error 401 - Unauthorized';
      errorDetails = 'You are not authorized to access this page.';
    } else if (error.status === 503) {
      errorMessage = 'Error 503 - Service Unavailable';
      errorDetails = 'The service is temporarily unavailable. Please try again later.';
    } else if (error.status === 418) {
      errorMessage = 'Error 418 - Contact Administrator';
      errorDetails = 'Please contact the system administrator for assistance.';
    }
  } else if (error instanceof Error) {
    errorMessage = 'Module Loading Error';
    errorDetails = error.message || 'Failed to load the requested module.';
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        p: 3,
        textAlign: 'center'
      }}
    >
      <Typography variant="h1" color="error" gutterBottom>
        {errorMessage}
      </Typography>
      <Typography variant="body1" color="textSecondary" paragraph>
        {errorDetails}
      </Typography>
      <Button
        component={Link}
        to="/"
        variant="contained"
        startIcon={<IconHome />}
        sx={{ mt: 2 }}
      >
        Return to Dashboard
      </Button>
    </Box>
  );
}

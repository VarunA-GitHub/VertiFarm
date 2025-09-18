// material-ui
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { useState } from 'react';
import { getAuth, sendPasswordResetEmail, deleteUser } from 'firebase/auth';
import { doc, deleteDoc } from 'firebase/firestore';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Paper from '@mui/material/Paper';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

// project imports
import MainCard from 'ui-component/cards/MainCard';
import { useAuth } from 'contexts/AuthContext';

// ==============================|| ACCOUNT SETTINGS PAGE ||============================== //

export default function AccountSettings() {
    const { currentUser } = useAuth();
    const [resetEmail, setResetEmail] = useState('');
    const [deleteEmail, setDeleteEmail] = useState('');
    const [resetStatus, setResetStatus] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteStatus, setDeleteStatus] = useState(null);
    const theme = useTheme();

    const handlePasswordReset = async () => {
        setResetStatus(null);
        try {
            const auth = getAuth();
            await sendPasswordResetEmail(auth, resetEmail);
            setResetStatus({ success: true, message: 'Password reset email sent!' });
        } catch (error) {
            setResetStatus({ success: false, message: error.message });
        }
    };

    const handleDeleteAccount = async () => {
        setDeleteStatus(null);
        try {
            const response = await axios.post('http://localhost:5000/api/users/request-delete', { email: deleteEmail });
            setDeleteStatus({ success: true, message: response.data.message || 'Deletion link sent to your email.' });
        } catch (error) {
            setDeleteStatus({ success: false, message: error.response?.data?.error || error.message });
        }
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            width: '100vw',
            background: theme => theme.palette.background.default,
            py: 0,
            px: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'stretch',
        }}>
            <Paper elevation={3} sx={{
                width: '100%',
                maxWidth: 900,
                minHeight: '100vh',
                borderRadius: 0,
                p: { xs: 2, sm: 6 },
                background: theme => theme.palette.background.paper,
                color: theme => theme.palette.text.primary,
                boxShadow: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
            }}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, letterSpacing: 1 }}>
                    Account Settings
                </Typography>
                <Divider sx={{ mb: 3 }} />
                {/* Profile Section */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" sx={{ mb: 1, letterSpacing: 0.5 }}>Profile</Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        You can update your account details, change your password, or set your preferences here.
                    </Typography>
                    <Box sx={{ mb: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}><b>Full Name:</b></Typography>
                        <Typography variant="body1">{currentUser?.name || 'N/A'}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}><b>Email Address:</b></Typography>
                        <Typography variant="body1">{currentUser?.email || 'N/A'}</Typography>
                    </Box>
                </Box>
                <Divider sx={{ mb: 3 }} />
                {/* Change Password Section */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" sx={{ mb: 1, letterSpacing: 0.5 }}>Change Password</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                        <TextField
                            label="Email Address"
                            variant="outlined"
                            size="small"
                            value={resetEmail}
                            onChange={e => setResetEmail(e.target.value)}
                            sx={{ width: 300, background: 'rgba(255,255,255,0.2)', borderRadius: 2, input: { color: 'primary.main' } }}
                            InputLabelProps={{ style: { color: 'primary.main' } }}
                        />
                        <Button variant="contained" onClick={handlePasswordReset} sx={{ background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', color: 'primary.contrastText', fontWeight: 600, borderRadius: 2 }}>
                            Send Reset Email
                        </Button>
                    </Box>
                    {resetStatus && (
                        <Typography color={resetStatus.success ? 'success.main' : 'error.main'}>
                            {resetStatus.message}
                        </Typography>
                    )}
                </Box>
                <Divider sx={{ mb: 3 }} />
                {/* Privacy Settings Placeholder */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" sx={{ mb: 1, letterSpacing: 0.5 }}>Privacy Settings</Typography>
                    <Typography variant="body2">
                        (Coming soon) Manage your consent to data usage and privacy preferences here.
                    </Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />
                {/* Delete Account Section */}
                <Box>
                    <Typography variant="h6" sx={{ color: 'error.main', mb: 1, letterSpacing: 0.5 }}>Delete Account</Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        To delete your account, enter your email and we will send you a secure deletion link.
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                        <TextField
                            label="Email Address"
                            variant="outlined"
                            size="small"
                            value={deleteEmail}
                            onChange={e => setDeleteEmail(e.target.value)}
                            sx={{ width: 300, background: 'rgba(255,255,255,0.2)', borderRadius: 2, input: { color: 'primary.main' } }}
                            InputLabelProps={{ style: { color: 'primary.main' } }}
                        />
                        <Button variant="outlined" color="error" sx={{ borderRadius: 2, fontWeight: 600, borderColor: 'rgba(255,255,255,0.4)' }} onClick={() => setDeleteDialogOpen(true)}>
                            Send Deletion Link
                        </Button>
                    </Box>
                    <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                        <DialogTitle>Confirm Account Deletion</DialogTitle>
                        <DialogContent>
                            <DialogContentText>
                                Are you sure you want to request account deletion? A secure link will be sent to your email if you proceed.
                            </DialogContentText>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
                            <Button color="error" onClick={handleDeleteAccount}>Send Link</Button>
                        </DialogActions>
                    </Dialog>
                    {deleteStatus && (
                        <Typography color={deleteStatus.success ? 'success.main' : 'error.main'} sx={{ mt: 1 }}>
                            {deleteStatus.message}
                        </Typography>
                    )}
                </Box>
            </Paper>
        </Box>
    );
} 
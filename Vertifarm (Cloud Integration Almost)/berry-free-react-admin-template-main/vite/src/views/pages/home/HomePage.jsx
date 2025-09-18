import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container, Grid, Card, IconButton, useTheme, useMediaQuery, Avatar, Divider, TextField, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { IconWaterpolo, IconBrain, IconTemperature, IconStack2, IconBrandTwitter, IconBrandFacebook, IconBrandLinkedin, IconMail, IconPhone, IconMapPin } from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../../contexts/AuthContext';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useFarming } from '../../../contexts/FarmingContext';

// Updated video and images
const HERO_VIDEO = "/vertical-farm.mp4";
const ABOUT_IMAGE = "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80";

const features = [
  { icon: <IconWaterpolo color="#388e3c" />, label: "Water Efficiency" },
  { icon: <IconBrain color="#388e3c" />, label: "AI-based Monitoring" },
  { icon: <IconTemperature color="#388e3c" />, label: "Climate Control" },
  { icon: <IconStack2 color="#388e3c" />, label: "Tower Stacking" }
];

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Urban Farmer",
    image: "https://randomuser.me/api/portraits/women/1.jpg",
    text: "VERTI FARM has transformed our urban farming operations. The automated monitoring system has increased our yield by 40% while reducing water usage."
  },
  {
    name: "Michael Chen",
    role: "Restaurant Owner",
    image: "https://randomuser.me/api/portraits/men/2.jpg",
    text: "The quality and consistency of produce from VERTI FARM is outstanding. It's revolutionized our supply chain and reduced our carbon footprint."
  },
  {
    name: "Emma Rodriguez",
    role: "Sustainability Director",
    image: "https://randomuser.me/api/portraits/women/3.jpg",
    text: "The IoT integration and real-time monitoring capabilities have made vertical farming more efficient than we ever imagined possible."
  }
];

const contactInfo = {
  email: "contact@Berry.com",
  phone: "+1 (555) 123-4567",
  address: "123 Green Street, Eco City, EC 12345",
  social: {
    twitter: "https://twitter.com/Berry",
    facebook: "https://facebook.com/Berry",
    linkedin: "https://linkedin.com/company/Berry"
  }
};

export default function HomePage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const handleAvatarClick = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const [featuresAnchorEl, setFeaturesAnchorEl] = React.useState(null);
  const openFeatures = Boolean(featuresAnchorEl);
  const handleFeaturesClick = (event) => setFeaturesAnchorEl(event.currentTarget);
  const handleFeaturesClose = () => setFeaturesAnchorEl(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = React.useState(false);
  const { sensorData, towerConfig, pots } = useFarming();

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogoutClick = () => {
    setLogoutDialogOpen(true);
  };

  const handleLogoutConfirm = () => {
    logout();
    setLogoutDialogOpen(false);
  };

  // Animated counter
  const AnimatedCounter = ({ value }) => {
    const [count, setCount] = React.useState(0);
    React.useEffect(() => {
      let start = 0;
      const end = value;
      if (!end || isNaN(end)) return;
      if (start === end) return;
      let incrementTime = 20;
      let step = Math.ceil(end / 50);
      let timer = setInterval(() => {
        start += step;
        if (start > end) start = end;
        setCount(start);
        if (start === end) clearInterval(timer);
      }, incrementTime);
      return () => clearInterval(timer);
    }, [value]);
    return <Typography variant="h3" color="primary" fontWeight={700}>{(value && !isNaN(value)) ? count.toLocaleString() : 'N/A'}</Typography>;
  };

  return (
    <Box sx={{ bgcolor: "#f9fbe7", minHeight: "100vh" }}>
      {/* Top Nav */}
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: "1px solid #e0e0e0" }}>
        <Toolbar sx={{ minHeight: 56, px: { xs: 1, sm: 2 } }}>
          <Box display="flex" alignItems="center" sx={{ flexGrow: 1, minHeight: 48 }}>
            {/* Logo Section - Matching Dashboard Style, improved alignment */}
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                userSelect: 'none',
                height: 48,
                pl: { xs: 0, sm: 1.5 },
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
                  pr: 2,
                  py: 0.5,
                }}
              >
                VERTI FARM
              </Typography>
            </Box>
          </Box>
          {/* Navigation links always visible */}
          <Button onClick={() => scrollToSection("home")} sx={{ color: "#333", fontWeight: 600, mx: 1, '&:hover': { color: '#388e3c', bgcolor: '#e8f5e9' } }}>Home</Button>
          <Button onClick={() => scrollToSection("about")} sx={{ color: "#333", fontWeight: 600, mx: 1, '&:hover': { color: '#388e3c', bgcolor: '#e8f5e9' } }}>About</Button>
          <Button onClick={() => scrollToSection("contact")} sx={{ color: "#333", fontWeight: 600, mx: 1, '&:hover': { color: '#388e3c', bgcolor: '#e8f5e9' } }}>Contact</Button>
          {/* Auth Buttons */}
          {currentUser ? (
            <>
              <Button onClick={() => navigate("/dashboard")} sx={{ color: "#333", fontWeight: 600, mx: 1, '&:hover': { color: '#388e3c', bgcolor: '#e8f5e9' } }}>Dashboard</Button>
              <Button onClick={handleLogoutClick} sx={{ color: "#fff", fontWeight: 600, mx: 1, bgcolor: 'error.main', borderRadius: 2, px: 3, '&:hover': { bgcolor: 'error.dark' } }}>Log Out</Button>
            </>
          ) : (
            <>
              <Button onClick={() => navigate("/pages/login")} sx={{ color: "#333", fontWeight: 600, mx: 1, '&:hover': { color: '#388e3c', bgcolor: '#e8f5e9' } }}>Login</Button>
              <Button onClick={() => navigate("/pages/register")} sx={{ color: "#333", fontWeight: 600, mx: 1, '&:hover': { color: '#388e3c', bgcolor: '#e8f5e9' } }}>Sign Up</Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: { xs: 350, md: 600 },
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
        id="home"
      >
        <motion.div
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            zIndex: 1,
            overflow: "hidden"
          }}
        >
          <video
            src={HERO_VIDEO}
            autoPlay
            muted
            loop
            playsInline
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "brightness(0.7)"
            }}
          />
        </motion.div>
        {/* Glassmorphism Frame for Hero Content */}
        <Box
          sx={{
            position: 'relative',
            zIndex: 2,
            px: { xs: 2, sm: 6 },
            py: { xs: 3, sm: 5 },
            bgcolor: 'rgba(255,255,255,0.25)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: 4,
            border: '1.5px solid rgba(255,255,255,0.35)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
            maxWidth: 520,
            mx: 'auto',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Typography variant="h3" fontWeight={800} sx={{ color: '#fff', mb: 2 }}>
            Revolutionizing Urban Agriculture
          </Typography>
          <Typography variant="h6" sx={{ color: '#fff', mb: 3, fontWeight: 500 }}>
            Experience the future of farming with our smart vertical farming towers.<br />
            Sustainable, efficient, and powered by cutting-edge technology.
          </Typography>
          <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
            <Button variant="contained" color="success" size="large" sx={{ fontWeight: 700, px: 4 }} onClick={() => navigate('/dashboard')}>
              Explore Dashboard
            </Button>
            <Button variant="outlined" color="success" size="large" sx={{ fontWeight: 700, px: 4 }} onClick={() => scrollToSection('contact')}>
              Contact Us
            </Button>
          </Box>
        </Box>
      </Box>

      {/* About Section */}
      <Box id="about" sx={{ py: 8, bgcolor: "#fff" }}>
        <Container>
          <Typography variant="h4" fontWeight={700} gutterBottom>About VertiFarm</Typography>
          <Typography variant="body1" color="text.secondary" maxWidth={700}>
            VertiFarm is revolutionizing urban agriculture with smart, sustainable vertical farming solutions. Our mission is to empower communities to grow more with less—less water, less space, and less effort. We combine IoT, automation, and data-driven insights to help you grow fresh produce anywhere, anytime.
          </Typography>
        </Container>
      </Box>

      {/* Features Section */}
      <Box id="features" sx={{ py: 8, bgcolor: "#f9fbe7", display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Container sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Typography variant="h4" fontWeight={700} gutterBottom align="center">Features</Typography>
          <Grid container spacing={6} justifyContent="center" alignItems="stretch">
            <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box textAlign="center">
                <IconWaterpolo size={40} color="#388e3c" />
                <Typography fontWeight={600} mt={2}>Water Efficiency</Typography>
                <Typography color="text.secondary">Save up to 90% water with precision irrigation.</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box textAlign="center">
                <IconWaterpolo size={40} color="#388e3c" />
                <Typography fontWeight={600} mt={2}>Selective Watering</Typography>
                <Typography color="text.secondary">Targeted watering for each plant, maximizing growth and minimizing waste.</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box textAlign="center">
                <IconStack2 size={40} color="#388e3c" />
                <Typography fontWeight={600} mt={2}>Modular Towers</Typography>
                <Typography color="text.secondary">Scalable, stackable towers for any space.</Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* How It Works / Technology Section */}
      <Box id="how" sx={{ py: 8, bgcolor: "#fff", display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Container sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Typography variant="h4" fontWeight={700} gutterBottom align="center">How It Works</Typography>
          <Grid container spacing={4} justifyContent="center">
            <Grid item xs={12} md={8}>
              <Box textAlign="center">
                <Typography fontWeight={600} mb={1}>1. Install & Connect</Typography>
                <Typography color="text.secondary" mb={2}>Set up your towers and connect to the VertiFarm cloud.</Typography>
                <Typography fontWeight={600} mb={1}>2. Monitor & Automate</Typography>
                <Typography color="text.secondary" mb={2}>Sensors and automation monitor crops and automate watering, lighting, and climate.</Typography>
                <Typography fontWeight={600} mb={1}>3. Harvest & Enjoy</Typography>
                <Typography color="text.secondary">Get real-time insights and enjoy fresh, local produce year-round.</Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Highlights Section */}
      <Box sx={{ py: 8, bgcolor: "#fff" }}>
        <Container>
          <Grid container spacing={4} justifyContent="center">
            <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box textAlign="center">
                <IconStack2 size={32} color="#388e3c" />
                <AnimatedCounter value={towerConfig?.potCount || (pots ? Math.ceil(pots.length / 4) : 0)} />
                <Typography fontWeight={600}>Towers Deployed</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box textAlign="center">
                <IconBrain size={32} color="#388e3c" />
                <AnimatedCounter value={pots ? pots.length : 0} />
                <Typography fontWeight={600}>Crops Monitored</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box textAlign="center">
                <IconWaterpolo size={32} color="#388e3c" />
                <AnimatedCounter value={sensorData?.waterSaved || 0} />
                <Typography fontWeight={600}>Water Saved (L)</Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Contact Section */}
      <Box id="contact" sx={{ py: 8, bgcolor: "#f9fbe7" }}>
        <Container>
          <Typography variant="h4" fontWeight={700} gutterBottom>Contact Us</Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 400 }}>
                <TextField label="Name" variant="outlined" required />
                <TextField label="Email" variant="outlined" required type="email" />
                <TextField label="Message" variant="outlined" required multiline rows={4} />
                <Button variant="contained" color="success" sx={{ fontWeight: 700, alignSelf: 'flex-start' }}>Send Message</Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box>
                <Typography fontWeight={600}>Email</Typography>
                <Typography color="text.secondary" mb={2}>vertifarmrvce@gmail.com</Typography>
                <Typography fontWeight={600}>Address</Typography>
                <Typography color="text.secondary">R.V. College of Engineering, Mysuru Road, RV Vidyaniketan Post, Bengaluru, Karnataka 560059</Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: "#000", color: "#fff", py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Typography variant="h6" fontWeight={700} sx={{ color: '#fff' }}>
                  VERTI FARM
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.8, color: '#fff' }}>
                Revolutionizing urban agriculture through sustainable vertical farming solutions.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" fontWeight={600} mb={2} sx={{ color: '#fff' }}>
                Quick Links
              </Typography>
              {["Home", "About", "Features", "Testimonials", "Contact"].map((item) => (
                <Button
                  key={item}
                  component={Link}
                  to={`/#${item.toLowerCase()}`}
                  sx={{
                    color: "#fff",
                    opacity: 0.8,
                    display: "block",
                    textAlign: "left",
                    "&:hover": { opacity: 1, color: '#fff' }
                  }}
                >
                  {item}
                </Button>
              ))}
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" fontWeight={600} mb={2} sx={{ color: '#fff' }}>
                Connect With Us
              </Typography>
              <Box display="flex" gap={2}>
                <IconButton
                  component="a"
                  href={contactInfo.social.twitter}
                  target="_blank"
                  sx={{ color: "#fff", opacity: 0.8, "&:hover": { opacity: 1, color: '#fff' } }}
                >
                  <IconBrandTwitter />
                </IconButton>
                <IconButton
                  component="a"
                  href={contactInfo.social.facebook}
                  target="_blank"
                  sx={{ color: "#fff", opacity: 0.8, "&:hover": { opacity: 1, color: '#fff' } }}
                >
                  <IconBrandFacebook />
                </IconButton>
                <IconButton
                  component="a"
                  href={contactInfo.social.linkedin}
                  target="_blank"
                  sx={{ color: "#fff", opacity: 0.8, "&:hover": { opacity: 1, color: '#fff' } }}
                >
                  <IconBrandLinkedin />
                </IconButton>
              </Box>
            </Grid>
          </Grid>
          <Divider sx={{ my: 4, borderColor: "rgba(255,255,255,0.1)" }} />
          <Typography variant="body2" textAlign="center" sx={{ opacity: 0.9, color: '#fff' }}>
            © {new Date().getFullYear()} VERTI FARM. All rights reserved.
          </Typography>
        </Container>
      </Box>

      {/* Logout Confirmation Dialog */}
      <Dialog open={logoutDialogOpen} onClose={() => setLogoutDialogOpen(false)}>
        <DialogTitle>Confirm Logout</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to log out? You will need to log in again to access your dashboard.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLogoutDialogOpen(false)} color="primary">
            Cancel
          </Button>
          <Button onClick={handleLogoutConfirm} color="error" variant="contained">
            Log Out
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
} 
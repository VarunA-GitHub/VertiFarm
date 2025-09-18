import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

export default function Footer() {
  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        justifyContent: 'center',
        pt: 3,
        mt: 'auto',
        bgcolor: '#000',
        width: '100%',
        color: '#fff'
      }}
    >
      {/* You can add your own copyright or leave this empty */}
      {/* <Typography variant="caption" color="#fff">© {new Date().getFullYear()} Your Company. All rights reserved.</Typography> */}
    </Stack>
  );
}

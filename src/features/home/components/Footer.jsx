import React from 'react';
import { Box, Container, Typography, Link, Button } from '@mui/material';
import { scrollBehavior } from './scrollBehavior';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        mt: 6,
        py: 3,
        px: 2,
        backgroundColor: '#1a1717ff',
        color: 'white',
        textAlign: 'center',
      }}
    >
      <Container maxWidth="md">
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          sx={{ mb: 2 }}
          onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
        >
          Back to top
        </Button>

        <Typography variant="body1">
          © {currentYear} Public Library. All rights reserved.
        </Typography>

        <Typography variant="body2" sx={{ mt: 1 }}>
          Developed by{' '}
          <Link
            href="https://github.com/sahadathosen-topu"
            target="_blank"
            rel="noopener"
            underline="hover"
            color="inherit"
            sx={{ fontWeight: 'bold' }}
          >
            Sahadat Hosen Topu
          </Link>
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;

'use client';

import React from 'react';
import { Container, Typography, Box, AppBar, Toolbar } from '@mui/material';
import DataTable from '@/components/DataTable';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
  return (
    <Box className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" className="flex-grow font-bold">
            Dynamic Data Table Manager
          </Typography>
          <ThemeToggle />
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" className="py-8">
        <Box className="mb-6">
          <Typography variant="h4" component="h1" className="font-bold mb-2">
            Employee Data Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Search, sort, edit, import, and export your data with ease
          </Typography>
        </Box>

        <DataTable />
      </Container>
    </Box>
  );
}



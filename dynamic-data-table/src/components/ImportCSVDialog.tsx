'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { setRows } from '@/store/tableSlice';
import { parseCSV } from '@/lib/csvHelpers';

interface ImportCSVDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ImportCSVDialog({ open, onClose }: ImportCSVDialogProps) {
  const dispatch = useDispatch();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setErrors([]);
      setSuccess(false);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setLoading(true);
    setErrors([]);
    setSuccess(false);

    const requiredFields = ['name', 'email', 'age', 'role'];
    const result = await parseCSV(file, requiredFields);

    setLoading(false);

    if (result.errors.length > 0) {
      setErrors(result.errors);
    } else {
      dispatch(setRows(result.data));
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setFile(null);
        setSuccess(false);
      }, 1500);
    }
  };

  const handleClose = () => {
    setFile(null);
    setErrors([]);
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Import CSV File</DialogTitle>
      <DialogContent>
        <Box className="space-y-4">
          <Typography variant="body2" color="text.secondary">
            Upload a CSV file with the following required columns: Name, Email, Age, Role.
            Optional columns: Department, Location.
          </Typography>

          <Box className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
            <input
              accept=".csv"
              style={{ display: 'none' }}
              id="csv-file-input"
              type="file"
              onChange={handleFileChange}
            />
            <label htmlFor="csv-file-input">
              <Button
                variant="outlined"
                component="span"
                startIcon={<CloudUpload />}
                size="large"
              >
                Choose CSV File
              </Button>
            </label>
            {file && (
              <Typography variant="body2" className="mt-2">
                Selected: {file.name}
              </Typography>
            )}
          </Box>

          {loading && (
            <Box className="flex justify-center py-4">
              <CircularProgress />
            </Box>
          )}

          {success && (
            <Alert severity="success">
              CSV imported successfully! {errors.length === 0 ? 'All rows processed.' : ''}
            </Alert>
          )}

          {errors.length > 0 && (
            <Alert severity="error">
              <Typography variant="subtitle2" className="font-semibold mb-2">
                Import Errors:
              </Typography>
              <List dense>
                {errors.slice(0, 10).map((error, index) => (
                  <ListItem key={index} className="px-0 py-0">
                    <ListItemText primary={error} className="text-sm" />
                  </ListItem>
                ))}
                {errors.length > 10 && (
                  <ListItem className="px-0 py-0">
                    <ListItemText
                      primary={`... and ${errors.length - 10} more errors`}
                      className="text-sm italic"
                    />
                  </ListItem>
                )}
              </List>
            </Alert>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          onClick={handleImport}
          variant="contained"
          disabled={!file || loading}
        >
          Import
        </Button>
      </DialogActions>
    </Dialog>
  );
}
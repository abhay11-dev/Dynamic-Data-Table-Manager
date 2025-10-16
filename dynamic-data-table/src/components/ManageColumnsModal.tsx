'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControlLabel,
  Checkbox,
  TextField,
  Box,
  Typography,
  List,
  ListItem,
  IconButton,
} from '@mui/material';
import { Add, DragIndicator } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { toggleColumnVisibility, addColumn } from '@/store/tableSlice';
import { ColumnConfig } from '@/types';

interface ManageColumnsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ManageColumnsModal({ open, onClose }: ManageColumnsModalProps) {
  const dispatch = useDispatch();
  const columns = useSelector((state: RootState) => state.table.columns);
  const [newColumnLabel, setNewColumnLabel] = useState('');
  const [newColumnId, setNewColumnId] = useState('');

  const handleToggleColumn = (columnId: string) => {
    dispatch(toggleColumnVisibility(columnId));
  };

  const handleAddColumn = () => {
    if (newColumnId && newColumnLabel) {
      const newColumn: ColumnConfig = {
        id: newColumnId.toLowerCase().replace(/\s+/g, '_'),
        label: newColumnLabel,
        visible: true,
        required: false,
        type: 'string',
      };
      dispatch(addColumn(newColumn));
      setNewColumnId('');
      setNewColumnLabel('');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Manage Columns</DialogTitle>
      <DialogContent>
        <Box className="mb-6">
          <Typography variant="subtitle1" className="mb-2 font-semibold">
            Column Visibility
          </Typography>
          <List>
            {columns.map((column) => (
              <ListItem key={column.id} className="px-0">
                <IconButton size="small" disabled className="mr-2">
                  <DragIndicator />
                </IconButton>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={column.visible}
                      onChange={() => handleToggleColumn(column.id)}
                      disabled={column.required}
                    />
                  }
                  label={
                    <span>
                      {column.label}
                      {column.required && (
                        <span className="text-xs text-gray-500 ml-2">(Required)</span>
                      )}
                    </span>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Box>

        <Box>
          <Typography variant="subtitle1" className="mb-2 font-semibold">
            Add New Column
          </Typography>
          <Box className="flex gap-2 items-start">
            <TextField
              label="Column ID"
              value={newColumnId}
              onChange={(e) => setNewColumnId(e.target.value)}
              size="small"
              placeholder="e.g., department"
              fullWidth
            />
            <TextField
              label="Column Label"
              value={newColumnLabel}
              onChange={(e) => setNewColumnLabel(e.target.value)}
              size="small"
              placeholder="e.g., Department"
              fullWidth
            />
            <IconButton
              color="primary"
              onClick={handleAddColumn}
              disabled={!newColumnId || !newColumnLabel}
              className="mt-1"
            >
              <Add />
            </IconButton>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained">
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
}
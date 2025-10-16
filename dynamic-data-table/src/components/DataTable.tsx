'use client';

import React, { useState, useMemo } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  TextField,
  Box,
  Button,
  Tooltip,
  TableSortLabel,
  Chip,
} from '@mui/material';
import {
  Edit,
  Delete,
  Save,
  Cancel,
  ViewColumn,
  FileUpload,
  FileDownload,
  Search,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import {
  updateRow,
  deleteRow,
  setSearchTerm,
  setSortConfig,
  setPage,
} from '@/store/tableSlice';
import { TableRow as TableRowType } from '@/types';
import ManageColumnsModal from './ManageColumnsModal';
import ImportCSVDialog from './ImportCSVDialog';
import ConfirmDialog from './ConfirmDialog';
import { exportToCSV } from '@/lib/csvHelpers';

export default function DataTable() {
  const dispatch = useDispatch();
  const { rows, columns, searchTerm, sortConfig, page, rowsPerPage } = useSelector(
    (state: RootState) => state.table
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedRow, setEditedRow] = useState<TableRowType | null>(null);
  const [manageColumnsOpen, setManageColumnsOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<string | null>(null);

  // Filter and sort rows
  const filteredAndSortedRows = useMemo(() => {
    let filtered = rows.filter((row) => {
      const searchLower = searchTerm.toLowerCase();
      return Object.values(row).some((value) =>
        String(value).toLowerCase().includes(searchLower)
      );
    });

    // Sort
    filtered.sort((a, b) => {
      const aValue = a[sortConfig.field];
      const bValue = b[sortConfig.field];

      if (aValue === undefined || bValue === undefined) return 0;

      let comparison = 0;
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else {
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return sortConfig.order === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [rows, searchTerm, sortConfig]);

  // Paginated rows
  const paginatedRows = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return filteredAndSortedRows.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredAndSortedRows, page, rowsPerPage]);

  // Visible columns
  const visibleColumns = columns.filter((col) => col.visible);

  const handleSort = (field: string) => {
    const isAsc = sortConfig.field === field && sortConfig.order === 'asc';
    dispatch(setSortConfig({ field, order: isAsc ? 'desc' : 'asc' }));
  };

  const handleEdit = (row: TableRowType) => {
    setEditingId(row.id);
    setEditedRow({ ...row });
  };

  const handleSave = () => {
    if (editedRow) {
      dispatch(updateRow(editedRow));
      setEditingId(null);
      setEditedRow(null);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditedRow(null);
  };

  const handleDeleteClick = (id: string) => {
    setRowToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (rowToDelete) {
      dispatch(deleteRow(rowToDelete));
      setDeleteDialogOpen(false);
      setRowToDelete(null);
    }
  };

  const handleEditChange = (field: string, value: string) => {
    if (editedRow) {
      const column = columns.find((col) => col.id === field);
      const parsedValue = column?.type === 'number' ? Number(value) : value;
      setEditedRow({ ...editedRow, [field]: parsedValue });
    }
  };

  const handleExport = () => {
    exportToCSV(filteredAndSortedRows, columns, 'table-export.csv');
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    dispatch(setPage(newPage));
  };

  return (
    <div className="w-full">
      {/* Toolbar */}
      <Paper className="p-4 mb-4">
        <Box className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <TextField
            placeholder="Search all fields..."
            value={searchTerm}
            onChange={(e) => dispatch(setSearchTerm(e.target.value))}
            size="small"
            className="w-full sm:w-96"
            InputProps={{
              startAdornment: <Search className="mr-2 text-gray-400" />,
            }}
          />
          <Box className="flex gap-2 flex-wrap">
            <Tooltip title="Manage Columns">
              <Button
                variant="outlined"
                startIcon={<ViewColumn />}
                onClick={() => setManageColumnsOpen(true)}
                size="small"
              >
                Columns
              </Button>
            </Tooltip>
            <Tooltip title="Import CSV">
              <Button
                variant="outlined"
                startIcon={<FileUpload />}
                onClick={() => setImportDialogOpen(true)}
                size="small"
              >
                Import
              </Button>
            </Tooltip>
            <Tooltip title="Export CSV">
              <Button
                variant="outlined"
                startIcon={<FileDownload />}
                onClick={handleExport}
                size="small"
              >
                Export
              </Button>
            </Tooltip>
          </Box>
        </Box>

        {/* Results info */}
        <Box className="mt-3 flex items-center gap-2">
          <Chip
            label={`${filteredAndSortedRows.length} results`}
            size="small"
            color="primary"
            variant="outlined"
          />
          {searchTerm && (
            <Chip
              label={`Searching: "${searchTerm}"`}
              size="small"
              onDelete={() => dispatch(setSearchTerm(''))}
            />
          )}
        </Box>
      </Paper>

      {/* Table */}
      <TableContainer component={Paper} className="shadow-lg">
        <Table>
          <TableHead>
            <TableRow className="bg-gray-50 dark:bg-gray-800">
              {visibleColumns.map((column) => (
                <TableCell key={column.id} className="font-bold">
                  <TableSortLabel
                    active={sortConfig.field === column.id}
                    direction={sortConfig.field === column.id ? sortConfig.order : 'asc'}
                    onClick={() => handleSort(column.id)}
                  >
                    {column.label}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell align="right" className="font-bold">
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={visibleColumns.length + 1} align="center" className="py-8">
                  <div className="text-gray-500">
                    {searchTerm ? 'No results found' : 'No data available'}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedRows.map((row) => {
                const isEditing = editingId === row.id;
                const displayRow = isEditing && editedRow ? editedRow : row;

                return (
                  <TableRow
                    key={row.id}
                    hover
                    className={isEditing ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
                  >
                    {visibleColumns.map((column) => (
                      <TableCell
                        key={column.id}
                        onDoubleClick={() => !isEditing && handleEdit(row)}
                        className="cursor-pointer"
                      >
                        {isEditing ? (
                          <TextField
                            value={displayRow[column.id] || ''}
                            onChange={(e) => handleEditChange(column.id, e.target.value)}
                            size="small"
                            fullWidth
                            type={column.type === 'number' ? 'number' : 'text'}
                            disabled={column.required && column.id === 'id'}
                          />
                        ) : (
                          displayRow[column.id]
                        )}
                      </TableCell>
                    ))}
                    <TableCell align="right">
                      {isEditing ? (
                        <Box className="flex gap-1 justify-end">
                          <Tooltip title="Save">
                            <IconButton size="small" color="primary" onClick={handleSave}>
                              <Save />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Cancel">
                            <IconButton size="small" onClick={handleCancel}>
                              <Cancel />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      ) : (
                        <Box className="flex gap-1 justify-end">
                          <Tooltip title="Edit (or double-click row)">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleEdit(row)}
                            >
                              <Edit />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteClick(row.id)}
                            >
                              <Delete />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={filteredAndSortedRows.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[10]}
        />
      </TableContainer>

      {/* Modals */}
      <ManageColumnsModal
        open={manageColumnsOpen}
        onClose={() => setManageColumnsOpen(false)}
      />
      <ImportCSVDialog
        open={importDialogOpen}
        onClose={() => setImportDialogOpen(false)}
      />
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Row"
        message="Are you sure you want to delete this row? This action cannot be undone."
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setRowToDelete(null);
        }}
      />
    </div>
  );
}
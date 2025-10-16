import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TableRow, ColumnConfig, SortConfig } from '@/types';

interface TableState {
  rows: TableRow[];
  columns: ColumnConfig[];
  searchTerm: string;
  sortConfig: SortConfig;
  page: number;
  rowsPerPage: number;
}

const defaultColumns: ColumnConfig[] = [
  { id: 'name', label: 'Name', visible: true, required: true, type: 'string' },
  { id: 'email', label: 'Email', visible: true, required: true, type: 'string' },
  { id: 'age', label: 'Age', visible: true, required: true, type: 'number' },
  { id: 'role', label: 'Role', visible: true, required: true, type: 'string' },
  { id: 'department', label: 'Department', visible: false, required: false, type: 'string' },
  { id: 'location', label: 'Location', visible: false, required: false, type: 'string' },
];

const defaultRows: TableRow[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', age: 28, role: 'Developer', department: 'Engineering', location: 'New York' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 32, role: 'Designer', department: 'Design', location: 'San Francisco' },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', age: 45, role: 'Manager', department: 'Operations', location: 'Chicago' },
  { id: '4', name: 'Alice Williams', email: 'alice@example.com', age: 26, role: 'Developer', department: 'Engineering', location: 'Austin' },
  { id: '5', name: 'Charlie Brown', email: 'charlie@example.com', age: 35, role: 'Analyst', department: 'Finance', location: 'Boston' },
  { id: '6', name: 'Diana Prince', email: 'diana@example.com', age: 29, role: 'Designer', department: 'Design', location: 'Seattle' },
  { id: '7', name: 'Ethan Hunt', email: 'ethan@example.com', age: 38, role: 'Developer', department: 'Engineering', location: 'Denver' },
  { id: '8', name: 'Fiona Green', email: 'fiona@example.com', age: 31, role: 'Manager', department: 'HR', location: 'Portland' },
  { id: '9', name: 'George Miller', email: 'george@example.com', age: 42, role: 'Analyst', department: 'Finance', location: 'Miami' },
  { id: '10', name: 'Hannah Lee', email: 'hannah@example.com', age: 27, role: 'Developer', department: 'Engineering', location: 'Los Angeles' },
  { id: '11', name: 'Ian Malcolm', email: 'ian@example.com', age: 50, role: 'Consultant', department: 'Strategy', location: 'Dallas' },
  { id: '12', name: 'Julia Roberts', email: 'julia@example.com', age: 33, role: 'Designer', department: 'Design', location: 'Phoenix' },
];

const initialState: TableState = {
  rows: defaultRows,
  columns: defaultColumns,
  searchTerm: '',
  sortConfig: { field: 'name', order: 'asc' },
  page: 0,
  rowsPerPage: 10,
};

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    setRows: (state, action: PayloadAction<TableRow[]>) => {
      state.rows = action.payload;
      state.page = 0;
    },
    addRow: (state, action: PayloadAction<TableRow>) => {
      state.rows.push(action.payload);
    },
    updateRow: (state, action: PayloadAction<TableRow>) => {
      const index = state.rows.findIndex(row => row.id === action.payload.id);
      if (index !== -1) {
        state.rows[index] = action.payload;
      }
    },
    deleteRow: (state, action: PayloadAction<string>) => {
      state.rows = state.rows.filter(row => row.id !== action.payload);
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
      state.page = 0;
    },
    setSortConfig: (state, action: PayloadAction<SortConfig>) => {
      state.sortConfig = action.payload;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    toggleColumnVisibility: (state, action: PayloadAction<string>) => {
      const column = state.columns.find(col => col.id === action.payload);
      if (column && !column.required) {
        column.visible = !column.visible;
      }
    },
    addColumn: (state, action: PayloadAction<ColumnConfig>) => {
      state.columns.push(action.payload);
    },
    reorderColumns: (state, action: PayloadAction<ColumnConfig[]>) => {
      state.columns = action.payload;
    },
  },
});

export const {
  setRows,
  addRow,
  updateRow,
  deleteRow,
  setSearchTerm,
  setSortConfig,
  setPage,
  toggleColumnVisibility,
  addColumn,
  reorderColumns,
} = tableSlice.actions;

export default tableSlice.reducer;
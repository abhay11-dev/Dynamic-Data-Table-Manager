'use client';

import { useRef } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import ThemeRegistry from '@/lib/ThemeRegistry';
import { Box, CircularProgress } from '@mui/material';
import { getStore } from '@/store';

export function Providers({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<ReturnType<typeof getStore>>();
  
  if (!storeRef.current) {
    storeRef.current = getStore();
  }

  if (!storeRef.current) {
    return <div>Loading...</div>;
  }

  const { store, persistor } = storeRef.current;

  return (
    <Provider store={store}>
      <PersistGate
        loading={
          <Box className="flex items-center justify-center h-screen">
            <CircularProgress />
          </Box>
        }
        persistor={persistor}
      >
        <ThemeRegistry>
          <div id="__next">{children}</div>
        </ThemeRegistry>
      </PersistGate>
    </Provider>
  );
}
'use client';

import { configureStore, combineReducers } from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage';
import { persistReducer, persistStore } from 'redux-persist';
import tableReducer from './tableSlice';
import themeReducer from './themeSlice';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['table', 'theme'],
};

const rootReducer = combineReducers({
  table: tableReducer,
  theme: themeReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const makeStore = () => {
  return configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE', 'persist/REGISTER'],
        },
      }),
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

// For client-side usage
let store: AppStore | undefined;
let persistor: any;

export const getStore = () => {
  if (typeof window === 'undefined') return undefined;
  
  if (!store) {
    store = makeStore();
    persistor = persistStore(store);
  }
  
  return { store, persistor };
};
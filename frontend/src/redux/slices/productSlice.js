import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchProducts = createAsyncThunk('products/fetchAll', async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return data;
});

export const fetchLowStock = createAsyncThunk('products/lowStock', async () => {
    const { data } = await api.get('/products/low-stock');
    return data;
});

export const fetchExpiring = createAsyncThunk('products/expiring', async () => {
    const { data } = await api.get('/products/expiring');
    return data;
});

export const createProduct = createAsyncThunk('products/create', async (product, { rejectWithValue }) => {
    try {
        const { data } = await api.post('/products', product);
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const updateProduct = createAsyncThunk('products/update', async ({ id, data: updates }, { rejectWithValue }) => {
    try {
        const { data } = await api.put(`/products/${id}`, updates);
        return data;
    } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const deleteProduct = createAsyncThunk('products/delete', async (id) => {
    await api.delete(`/products/${id}`);
    return id;
});

export const restockProduct = createAsyncThunk('products/restock', async ({ id, quantity, note }) => {
    const { data } = await api.post(`/products/${id}/restock`, { quantity, note });
    return data;
});

const productSlice = createSlice({
    name: 'products',
    initialState: { items: [], lowStock: [], expiring: [], loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => { state.loading = true; })
            .addCase(fetchProducts.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
            .addCase(fetchProducts.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
            .addCase(fetchLowStock.fulfilled, (state, action) => { state.lowStock = action.payload; })
            .addCase(fetchExpiring.fulfilled, (state, action) => { state.expiring = action.payload; })
            .addCase(createProduct.fulfilled, (state, action) => { state.items.unshift(action.payload); })
            .addCase(updateProduct.fulfilled, (state, action) => {
                const idx = state.items.findIndex(p => p._id === action.payload._id);
                if (idx !== -1) state.items[idx] = action.payload;
            })
            .addCase(deleteProduct.fulfilled, (state, action) => {
                state.items = state.items.filter(p => p._id !== action.payload);
            })
            .addCase(restockProduct.fulfilled, (state, action) => {
                const idx = state.items.findIndex(p => p._id === action.payload._id);
                if (idx !== -1) state.items[idx] = action.payload;
            });
    },
});

export default productSlice.reducer;

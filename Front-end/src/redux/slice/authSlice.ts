import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SearchPost {
  _id: string;
  username: string;
  description: string;
  profile_picture_path: string;
  image_path?: string;
  like?: number;
  likes?: string[];
  createdAt?: string;
}

interface SearchResult {
  users: {
    _id: string;
    username: string;
    profile_picture_path: string;
  }[];
  posts: SearchPost[];
}

interface User {
  _id: string;
  username: string;
  email: string;
  address?: string;
  work?: string;
  profile_picture_path?: string;
  impress?: number;
  profile_view?: number;
  friends?: string[];
  social_media?: {
    twitter?: string;
    linkedin?: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface SearchResults {
  users: {
    _id: string;
    username: string;
    profile_picture_path: string;
  }[];
  posts: {
    _id: string;
    username: string;
    description: string;
    profile_picture_path: string;
  }[];
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  searchResults: SearchResults;
  searchTerm: string;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
  searchResults: { users: [], posts: [] },
  searchTerm: "",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
      if (action.payload) {
        state.error = null;
      }
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
    logout: (state) => {
      state.user = null;
      state.error = null;
      state.searchResults = { users: [], posts: [] };
      state.searchTerm = "";
      localStorage.removeItem("token");
    },
    clearError: (state) => {
      state.error = null;
    },
    setSearchResults: (state, action: PayloadAction<SearchResults>) => {
      state.searchResults = action.payload;
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
    clearSearch: (state) => {
      state.searchResults = { users: [], posts: [] };
      state.searchTerm = "";
    },
  },
});

export const {
  setUser,
  setLoading,
  logout,
  setError,
  clearError,
  setSearchResults,
  setSearchTerm,
  clearSearch,
} = authSlice.actions;
export const getAuth = (state: any) => state.auth;
export default authSlice.reducer;

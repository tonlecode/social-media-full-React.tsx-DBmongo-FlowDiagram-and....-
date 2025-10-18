import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Header from "./component/Header";
import Login from "./component/Login";
import Register from "./component/Register";
import Profile from "./component/Profile";
import OnYourMind from "./component/OnYourMind";
import NewFeed from "./component/NewFeed";
import Sponsor from "./component/Sponsor";
import FriendList from "./component/FriendList";
import { useAppDispatch, useAppSelector } from "./redux/hook/hook";
import { getAuth, setLoading, setUser } from "./redux/slice/authSlice";
import { useEffect } from "react";
import axios from "axios";
import { base_url } from "./base_url";

const MainLayout = () => (
  <>
    <Header />
    <div className="bg-gray-200 dark:bg-gray-600 h-[100vh] fixed top-[10vh] left-0 w-full py-5">
      <div className="container mx-auto flex justify-between gap-10">
        <div className="hidden lg:block flex-[0.6]">
          <Profile />
        </div>
        <div className="flex-1 h-[90vh] overflow-auto pb-10">
          {/* <OnYourMind /> */}
          <NewFeed />
        </div>
        <div className="hidden lg:block flex-[0.6] overflow-auto h-[90vh]">
          <Sponsor />
          <FriendList />
        </div>
      </div>
    </div>
  </>
);

export default function App() {
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector(getAuth);

  const checkAuth = async () => {
    dispatch(setLoading(true));
    const token = localStorage.getItem("token");

    if (token) {
      try {
        const response = await axios.get(base_url + "/auth/check-auth", {
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        if (response.status === 200 && response.data.user) {
          dispatch(setUser(response.data.user));
        }
      } catch (error) {
        localStorage.removeItem("token");
      }
    }
    dispatch(setLoading(false));
  };

  useEffect(() => {
    checkAuth();
  }, []);

  if (loading) {
    return <h1>Loading...</h1>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route
          path="/register"
          element={user ? <Navigate to="/" /> : <Register />}
        />
        <Route
          path="/"
          element={user ? <MainLayout /> : <Navigate to="/login" />}
        />
      </Routes>
    </BrowserRouter>
  );
}

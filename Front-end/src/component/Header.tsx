import { useEffect, useState } from "react";
import { IoMdSearch } from "react-icons/io";
import { IoMoon } from "react-icons/io5";
import { AiOutlineMessage } from "react-icons/ai";
import { MdNotificationsActive } from "react-icons/md";
import { BsQuestionCircleFill } from "react-icons/bs";
import { IoIosSunny } from "react-icons/io";
import { useAppDispatch, useAppSelector } from "../redux/hook/hook";
import {
  getAuth,
  logout,
  setSearchTerm,
  setSearchResults,
} from "../redux/slice/authSlice";
import NotificationDropdown from "./NotificationDropdown";
import { Link, useNavigate } from "react-router-dom";
import { base_url } from "../base_url";
import { AxiosInstance } from "../axois";

function Header() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector(getAuth);
  const [currentTheme, setCurrentTheme] = useState("");
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const searchTerm = useAppSelector((state) => state.auth.searchTerm);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  // Handle search functionality
  useEffect(() => {
    const handleSearch = async () => {
      if (searchTerm.length >= 1) {
        try {
          console.log("Searching for:", searchTerm);

          const [usersResponse, postsResponse] = await Promise.all([
            AxiosInstance.get(`/friend/search-users?query=${searchTerm}`),
            AxiosInstance.get(`/post/search?query=${searchTerm}`),
          ]);

          console.log("Users response:", usersResponse.data);
          console.log("Posts response:", postsResponse.data);

          const users = usersResponse.data.users || [];
          const posts = postsResponse.data.posts || [];

          console.log("Processed search results:", { users, posts });

          dispatch(
            setSearchResults({
              users,
              posts,
            })
          );
        } catch (error) {
          console.error("Error searching:", error);
        }
      } else {
        dispatch(setSearchResults({ users: [], posts: [] }));
      }
    };

    const timeoutId = setTimeout(handleSearch, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, dispatch]);

  // Theme effect
  useEffect(() => {
    if (
      localStorage.theme === "dark" ||
      (!("theme" in localStorage) &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    ) {
      document.documentElement.classList.add("dark");
      setCurrentTheme("dark");
    } else {
      document.documentElement.classList.remove("dark");
      setCurrentTheme("light");
    }
  }, []);

  // Fetch unread notifications count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (!user) return;
      try {
        const response = await AxiosInstance.get(`/notification/unread-count/${user._id}`);
        setUnreadCount(response.data.count);
      } catch (error) {
        console.error('Error fetching unread count:', error);
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [user]);

  const changeTheme = (theme: string) => {
    if (theme == "light") {
      localStorage.theme = "light";
      document.documentElement.classList.remove("dark");
      setCurrentTheme("light");
    } else {
      localStorage.theme = "dark";
      document.documentElement.classList.add("dark");
      setCurrentTheme("dark");
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 fixed left-0 top-0 w-full ">
      <div className="container mx-auto h-[10vh] flex justify-between">
        <div className=" flex items-center">
          <h1 className="text-md font-bold lg:text-2xl text-cyan-400">
            Tonleverse
          </h1>
          <div className="flex items-center relative">
            <input
              type="text"
              placeholder="Search for posts, users..."
              value={searchTerm}
              onChange={(e) => dispatch(setSearchTerm(e.target.value))}
              className="bg-gray-100 dark:bg-gray-700 dark:text-white ml-5 rounded-lg px-4 py-2 hidden md:block w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <IoMdSearch className="ml-5 md:-ml-7 text-sm dark:text-gray-400" />

            {/* Quick Search Results Dropdown */}
            {searchTerm && (
              <div className="absolute top-full left-5 mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden z-50">
                <div className="p-2 bg-gray-50 dark:bg-gray-750">
                  <span className="text-sm text-gray-500">
                    Press Enter to see all results
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
        <ul className="flex items-center">
          <li className="ml-2 md:ml-5">
            {currentTheme === "dark" ? (
              <IoIosSunny
                className="cursor-pointer text-lg hover:text-black hover:scale-110 transition-all dark:text-gray-200"
                onClick={() => changeTheme("light")}
              />
            ) : (
              <IoMoon
                className="cursor-pointer text-lg hover:text-black hover:scale-110 transition-all dark:text-gray-200"
                onClick={() => changeTheme("dark")}
              />
            )}
          </li>
          <li className="ml-2 md:ml-5">
            <AiOutlineMessage className="cursor-pointer text-lg hover:text-black hover:scale-110 transition-all dark:text-gray-200" />
          </li>
          <li className="ml-2 md:ml-5 relative">
            <div className="relative" onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}>
              <MdNotificationsActive className="cursor-pointer text-lg hover:text-black hover:scale-110 transition-all dark:text-gray-200" />
              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </div>
            <NotificationDropdown
              userId={user?._id || ''}
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
            />
          </li>
          <li className="ml-2 md:ml-5">
            <BsQuestionCircleFill className="cursor-pointer text-lg hover:text-black hover:scale-110 transition-all dark:text-gray-200" />
          </li>
          <li className="ml-2 md:ml-5 relative">
            {user ? (
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Logout
                </button>

               

                {isProfileMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-700 rounded-lg shadow-lg py-1">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      Profile
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsProfileMenuOpen(false);
                      }}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-600"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Login
              </Link>
            )}
          </li>
        </ul>
      </div>
    </div>
  );
}

export default Header;

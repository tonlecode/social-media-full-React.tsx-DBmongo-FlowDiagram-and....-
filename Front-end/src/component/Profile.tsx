import Girl from "../assets/girl1.jpg";
import { AiOutlineUserAdd } from "react-icons/ai";
import { FaLocationDot } from "react-icons/fa6";
import { MdOutlineWork } from "react-icons/md";
import { FaTwitter } from "react-icons/fa";
import { FaLinkedinIn } from "react-icons/fa6";
import { useAppSelector } from "../redux/hook/hook";
import { getAuth } from "../redux/slice/authSlice";
import { base_url } from "../base_url";

const Profile = () => {
  const { user, loading } = useAppSelector(getAuth);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-5">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <img
            src={
              user?.profile_picture_path
                ? `${base_url}/uploads/${user?.profile_picture_path}`
                : Girl
            }
            className="h-32 w-32 rounded-full object-cover"
            alt={user?.username || "Profile"}
          />
          <div className="ml-5">
            <h1 className="dark:text-gray-200">{user?.username}</h1>
            <p className="">{user?.friends?.length} friends</p>
          </div>
        </div>
      </div>

      <hr className="my-5" />

      <div className="flex items-center">
        <FaLocationDot className="text-lg" />
        <p className="ml-5">{user?.address}</p>
      </div>
      <div className="flex items-center mt-2">
        <MdOutlineWork className="text-lg" />
        <p className="ml-5">{user?.work}</p>
      </div>

      <hr className="my-5" />

      <div className="flex justify-between items-center">
        <p>Who viwe your profile</p>
        <h2>{user?.profile_view}</h2>
      </div>
      <div className="flex justify-between items-center mt-2">
        <p>Impress from your friends</p>
        <h2>{user?.profile_view}</h2>
      </div>

      <hr className="my-5" />

      <h2>Social Media</h2>
      <div className="flex justify-between mt-5">
        <div className="flex items-center">
          <FaTwitter className="text-lg cursor-pointer" />
          <p className="ml-5 font-semibold">Twitter</p>
        </div>
      </div>
      <div className="flex justify-between mt-5">
        <div className="flex items-center ">
          <FaLinkedinIn className="text-lg cursor-pointer" />
          <p className="ml-5 font-semibold">Linkedin</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;

import Girl from "../assets/girl1.jpg";
import { FaImage } from "react-icons/fa6";
import { IoVideocam } from "react-icons/io5";
import { GrAttachment } from "react-icons/gr";
import { AxiosInstance } from "../axois";
import { useEffect, useState } from "react";
import { useAppSelector } from "../redux/hook/hook";
import { getAuth } from "../redux/slice/authSlice";

const OnYourMind = ({ onPostAdded }: { onPostAdded?: () => void }) => {
  const [addPostPopup, setAddPostPopup] = useState(false);
  const { user } = useAppSelector(getAuth);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (image) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(image);
    } else {
      setImagePreview(null);
    }
  }, [image]);

  const addPost = async () => {
    if (!user?._id) {
      setError("Please log in to create a post");
      return;
    }

    if (!description.trim() && !image) {
      setError("Please add a description or image");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("description", description.trim());
      if (image) formData.append("image", image);
      formData.append("user_id", user._id);
      formData.append("username", user.username || "");
      formData.append("profile_picture_path", user.profile_picture_path || "");

      // Debug: Log the form data
      console.log("User:", user);
      console.log("Form data entries:");
      for (let pair of formData.entries()) {
        console.log(pair[0], pair[1]);
      }

      const response = await AxiosInstance.post("/post/add-post", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (response.status === 201) {
        setDescription("");
        setImage(null);
        setImagePreview(null);
        setAddPostPopup(false);
        if (onPostAdded) onPostAdded();
      }
    } catch (error: any) {
      setError(error.message || "Failed to create post");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {addPostPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="w-[30rem] bg-white rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Create Post</h2>
              <button
                onClick={() => setAddPostPopup(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <textarea
                placeholder="What's on your mind?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 border rounded-lg resize-none h-32 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              {imagePreview && (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-60 w-full object-cover rounded-lg"
                  />
                  <button
                    onClick={() => {
                      setImage(null);
                      setImagePreview(null);
                    }}
                    className="absolute top-2 right-2 bg-white rounded-full p-1 hover:bg-gray-100"
                  >
                    ×
                  </button>
                </div>
              )}

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex justify-between items-center">
                <label className="flex items-center space-x-2 cursor-pointer text-blue-500 hover:text-blue-600">
                  <FaImage />
                  <span>Add Image</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files?.[0] || null)}
                  />
                </label>

                <button
                  onClick={addPost}
                  disabled={isLoading}
                  className={`px-4 py-2 rounded-lg ${
                    isLoading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-600 text-white"
                  }`}
                >
                  {isLoading ? "Posting..." : "Post"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 p-5 rounded-lg">
        <div className="flex items-center">
          <button
            onClick={() => setAddPostPopup(true)}
            className="bg-gray-200 ml-5 rounded-full px-4 py-2 w-full text-left text-sm hover:bg-gray-300 transition-colors"
          >
            What's on your mind?
          </button>
        </div>

        <hr className="my-5" />
        <div className="flex justify-between">
          <button
            onClick={() => setAddPostPopup(true)}
            className="flex items-center cursor-pointer rounded-lg px-4 py-2 hover:bg-gray-200 transition-all"
          >
            <FaImage className="text-green-500" />
            <p className="ml-2">Image</p>
          </button>
          <button
            disabled
            className="flex items-center cursor-not-allowed rounded-lg px-4 py-2 opacity-50"
          >
            <IoVideocam className="text-red-500" />
            <p className="ml-2">Video</p>
          </button>
          <button
            disabled
            className="flex items-center cursor-not-allowed rounded-lg px-4 py-2 opacity-50"
          >
            <GrAttachment />
            <p className="ml-2">Attachment</p>
          </button>
        </div>
      </div>
    </>
  );
};

export default OnYourMind;

// const bcrypt = require("bcrypt");
// const User = require("../model/User");
// const jwt = require("jsonwebtoken");

// const authController = {
//   register: async (req, res) => {
//     const { username, email, password, address, work, profile_picture_path } =
//       req.body;

//     const salt = await bcrypt.genSalt();
//     const hashPassword = await bcrypt.hash(password, salt);

//     const newUser = new User({
//       username,
//       email,
//       password: hashPassword,
//       address,
//       work,
//       profile_picture_path,
//     });

//     try {
//       await newUser.save();
//       return res.status(201).json(newUser);
//     } catch (error) {
//       return res.json(error);
//     }
//   },
//   login: async (req, res) => {
//     try {
//       const { email, password } = req.body;

//       const user = await User.findOne({ email });
//       if (!user) return res.status(401).json({ message: "Unauthentication" });
//       const compare = await bcrypt.compare(password, user.password);
//       if (!compare)
//         return res.status(401).json({ message: "Password not corect !" });
//       const token = getToken(user);

//       return res.status(200).json({
//         user,
//         token,
//         message: "login success",
//       });
//     } catch (error) {
//       return res.status(400).json(error.message);
//     }
//   },
// };
// module.exports = authController;

// function getToken(user) {
// 	return jwt.sign({
// 		data: user
// 	},process.env.JWT_KEY, { expiresIn: '5h'});
// }
// ===============================
const bcrypt = require("bcrypt");
const User = require("../model/User");
const jwt = require("jsonwebtoken");
const { checkout } = require("../routes/authRoute");

const authController = {
  register: async (req, res) => {
    try {
      const { username, email, password, address, work, profile_picture_path } =
        req.body;

      // check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      // hash password
      const salt = await bcrypt.genSalt(10);
      const hashPassword = await bcrypt.hash(password, salt);

      const newUser = new User({
        username,
        email,
        password: hashPassword,
        address,
        work,
        profile_picture_path,
      });

      await newUser.save();

      // exclude password before sending response
      const { password: _, ...userWithoutPassword } = newUser._doc;

      return res.status(201).json({
        user: userWithoutPassword,
        message: "User registered successfully",
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) return res.status(401).json({ message: "Unauthenticated" });

      const compare = await bcrypt.compare(password, user.password);
      if (!compare)
        return res.status(401).json({ message: "Password not correct!" });

      const token = getToken(user);

      //  password
      const { password: _, ...userWithoutPassword } = user._doc;

      return res.status(200).json({
        user: userWithoutPassword,
        token,
        message: "Login success",
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  },
 checkAuth: async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user }); // ✅ always return wrapped user object
  } catch (error) {
    res.status(401).json({ message: "Unauthenticated" });
  }
}

};

module.exports = authController;

// generate JWT token
function getToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_KEY,
    { expiresIn: "5h" }
  );
}

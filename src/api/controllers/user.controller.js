const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const Game = require("../models/game.model");
const cloudinary = require("../../config/cloudinary");

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "Ya existe un usuario con ese email" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "La imagen es obligatoria" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: "user",
      image: req.file.path,
      imagePublicId: req.file.filename,
      favoriteGames: []
    });

    const savedUser = await newUser.save();

    const userWithoutPassword = await User.findById(savedUser._id).select("-password");

    return res.status(201).json({
        message: "Usuario creado correctamente",
        user: userWithoutPassword
    });
  } catch (error) {
    return res.status(500).json({ message: "Error al registrar usuario", error });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email })
        .select("+password")
        .populate("favoriteGames");

    if (!user) {
      return res.status(400).json({ message: "Email o contraseña incorrectos" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Email o contraseña incorrectos" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    const userWithoutPassword = await User.findById(user._id)
        .select("-password")
        .populate("favoriteGames");

    return res.status(200).json({
        message: "Login correcto",
        token,
        user: userWithoutPassword
    });
  } catch (error) {
    return res.status(500).json({ message: "Error al iniciar sesión", error });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("favoriteGames");

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: "Error al obtener el perfil", error });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("favoriteGames");

    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: "Error al obtener usuarios", error });
  }
};

const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Rol no válido" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.status(200).json({
      message: "Rol actualizado correctamente",
      user: updatedUser
    });
  } catch (error) {
    return res.status(500).json({ message: "Error al cambiar el rol", error });
  }
};

const addFavoriteGame = async (req, res) => {
  try {
    const { gameId } = req.params;

    const game = await Game.findById(gameId);

    if (!game) {
      return res.status(404).json({ message: "Juego no encontrado" });
    }

    const user = await User.findById(req.user._id);

    const alreadyExists = user.favoriteGames.some(
      (favoriteGame) => favoriteGame.toString() === gameId
    );

    if (alreadyExists) {
      return res.status(400).json({ message: "Este juego ya está en favoritos" });
    }

    user.favoriteGames.push(gameId);

    await user.save();

    const updatedUser = await User.findById(req.user._id)
      .select("-password")
      .populate("favoriteGames");

    return res.status(200).json({
      message: "Juego añadido a favoritos",
      user: updatedUser
    });
  } catch (error) {
    return res.status(500).json({ message: "Error al añadir favorito", error });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const isOwnAccount = req.user._id.toString() === id;
    const isUserAdmin = req.user.role === "admin";

    if (!isOwnAccount && !isUserAdmin) {
      return res.status(403).json({
        message: "No puedes eliminar la cuenta de otro usuario"
      });
    }

    const userToDelete = await User.findById(id);

    if (!userToDelete) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    if (userToDelete.imagePublicId) {
      await cloudinary.uploader.destroy(userToDelete.imagePublicId);
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Usuario e imagen eliminados correctamente"
    });
  } catch (error) {
    return res.status(500).json({ message: "Error al eliminar usuario", error });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  getUsers,
  changeUserRole,
  addFavoriteGame,
  deleteUser
};
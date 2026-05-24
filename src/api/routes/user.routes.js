const express = require("express");
const {
  register,
  login,
  getProfile,
  getUsers,
  changeUserRole,
  addFavoriteGame,
  deleteUser
} = require("../controllers/user.controller");

const upload = require("../../middlewares/upload.middleware");
const { isAuth } = require("../../middlewares/auth.middleware");
const { isAdmin } = require("../../middlewares/role.middleware");

const router = express.Router();

router.post("/register", upload.single("image"), register);
router.post("/login", login);

router.get("/profile", isAuth, getProfile);

router.get("/", isAuth, isAdmin, getUsers);

router.put("/:id/role", isAuth, isAdmin, changeUserRole);

router.put("/favorites/:gameId", isAuth, addFavoriteGame);

router.delete("/:id", isAuth, deleteUser);

module.exports = router;
const express = require("express");
const {
  getGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame
} = require("../controllers/game.controller");

const { isAuth } = require("../../middlewares/auth.middleware");
const { isAdmin } = require("../../middlewares/role.middleware");

const router = express.Router();

router.get("/", getGames);
router.get("/:id", getGameById);

router.post("/", isAuth, isAdmin, createGame);
router.put("/:id", isAuth, isAdmin, updateGame);
router.delete("/:id", isAuth, isAdmin, deleteGame);

module.exports = router;
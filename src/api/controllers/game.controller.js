const Game = require("../models/game.model");

const getGames = async (req, res) => {
  try {
    const games = await Game.find();
    return res.status(200).json(games);
  } catch (error) {
    return res.status(500).json({ message: "Error al obtener los juegos", error });
  }
};

const getGameById = async (req, res) => {
  try {
    const { id } = req.params;
    const game = await Game.findById(id);

    if (!game) {
      return res.status(404).json({ message: "Juego no encontrado" });
    }

    return res.status(200).json(game);
  } catch (error) {
    return res.status(500).json({ message: "Error al obtener el juego", error });
  }
};

const createGame = async (req, res) => {
  try {
    const newGame = new Game(req.body);
    const savedGame = await newGame.save();

    return res.status(201).json(savedGame);
  } catch (error) {
    return res.status(500).json({ message: "Error al crear el juego", error });
  }
};

const updateGame = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedGame = await Game.findByIdAndUpdate(id, req.body, {
      new: true
    });

    if (!updatedGame) {
      return res.status(404).json({ message: "Juego no encontrado" });
    }

    return res.status(200).json(updatedGame);
  } catch (error) {
    return res.status(500).json({ message: "Error al actualizar el juego", error });
  }
};

const deleteGame = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedGame = await Game.findByIdAndDelete(id);

    if (!deletedGame) {
      return res.status(404).json({ message: "Juego no encontrado" });
    }

    return res.status(200).json({ message: "Juego eliminado correctamente" });
  } catch (error) {
    return res.status(500).json({ message: "Error al eliminar el juego", error });
  }
};

module.exports = {
  getGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame
};
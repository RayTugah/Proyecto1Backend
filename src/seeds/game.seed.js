const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Game = require("../api/models/game.model");

dotenv.config();

const games = [
  {
    title: "The Legend of Zelda: Breath of the Wild",
    genre: "Aventura",
    platform: "Nintendo Switch",
    year: 2017,
    description: "Juego de aventura y mundo abierto."
  },
  {
    title: "God of War",
    genre: "Acción",
    platform: "PlayStation",
    year: 2018,
    description: "Juego de acción y aventura basado en la mitología nórdica."
  },
  {
    title: "Minecraft",
    genre: "Sandbox",
    platform: "Multiplataforma",
    year: 2011,
    description: "Juego de construcción, exploración y supervivencia."
  },
  {
    title: "EA Sports FC 24",
    genre: "Deportes",
    platform: "Multiplataforma",
    year: 2023,
    description: "Juego de fútbol."
  },
  {
    title: "The Last of Us",
    genre: "Aventura",
    platform: "PlayStation",
    year: 2013,
    description: "Juego de acción y aventura en un mundo postapocalíptico."
  }
];

const seedGames = async () => {
  try {
    await mongoose.connect(process.env.DB_URL);

    console.log("Conectado a MongoDB");

    await Game.deleteMany();
    console.log("Juegos anteriores eliminados");

    await Game.insertMany(games);
    console.log("Juegos insertados correctamente");

    await mongoose.disconnect();
    console.log("Desconectado de MongoDB");
  } catch (error) {
    console.error("Error ejecutando la semilla:", error);
    await mongoose.disconnect();
  }
};

seedGames();
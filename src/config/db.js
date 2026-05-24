const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    console.log("Intentando conectar a MongoDB...");
    console.log("DB_URL existe:", Boolean(process.env.DB_URL));

    await mongoose.connect(process.env.DB_URL, {
      serverSelectionTimeoutMS: 10000
    });

    console.log("Conectado correctamente a MongoDB Atlas");
  } catch (error) {
    console.error("Error conectando a MongoDB:");
    console.error("Nombre:", error.name);
    console.error("Código:", error.code);
    console.error("Mensaje:", error.message);
  }
};

module.exports = { connectDB };
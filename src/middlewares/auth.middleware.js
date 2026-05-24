const jwt = require("jsonwebtoken");
const User = require("../api/models/user.model");

const isAuth = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      return res.status(401).json({ message: "No hay token" });
    }

    const token = authorization.replace("Bearer ", "");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Usuario no encontrado" });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({ message: "Token no válido", error });
  }
};

module.exports = { isAuth };
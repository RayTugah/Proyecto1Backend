const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Acceso solo permitido a administradores" });
  }

  next();
};

module.exports = { isAdmin };
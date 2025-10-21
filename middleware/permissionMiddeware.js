const authorizeRole = (roles = []) => {
  return (req, res, next) => {
    const userRole = req.user?.role.key;
    if (!roles.includes(userRole)) {
        res.status(403)
        throw new Error("Access Denied")
    }
    next();
  };
};

export default authorizeRole ;
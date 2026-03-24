function roleMiddleware(allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: "Вам отказано в доступе к данному ресурсу",
            });
        }
        next();
    };
}

module.exports = roleMiddleware;

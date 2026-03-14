let jwt = require("jsonwebtoken");
let userController = require("../controllers/users");
const fs = require("fs");
const path = require("path");

const publicKey = fs.readFileSync(
  path.join(__dirname, "../keys/jwtRS256.key.pub"),
  "utf8",
);
module.exports = {
  checkLogin: async function (req, res, next) {
    try {
      let token = req.headers.authorization;
      if (!token || !token.startsWith("Bearer")) {
        return res.status(401).send("ban chua dang nhap");
      }
      token = token.split(" ")[1];
      let result;

      try {
        result = jwt.verify(token, publicKey, { algorithms: ["RS256"] });
      } catch (error) {
        return res.status(401).send("token khong hop le hoac da het han");
      }

      if (result.exp * 1000 <= Date.now()) {
        return res.status(401).send("token khong hop le hoac da het han");
      }

      if (
        userController.FindUserById &&
        !req.app.locals.dbReady &&
        req.app.locals.dbReady !== undefined
      ) {
        return res.status(503).send("database chua ket noi");
      }

      let user;

      try {
        user = await userController.FindUserById(result.id);
      } catch (error) {
        return res.status(503).send("database chua ket noi");
      }

      if (user) {
        req.user = user;
        return next();
      }

      return res.status(401).send("ban chua dang nhap");
    } catch (error) {
      return res.status(500).send("loi he thong");
    }
  },
};

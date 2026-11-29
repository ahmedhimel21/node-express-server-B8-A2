import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT,
  db_uri: process.env.DB_URI,
  base_url: process.env.BASE_URL,
  jwt_secret: process.env.JWT_SECRET as string,
  refresh_secret: process.env.JWT_REFRESH_SECRET as string,
};
export default config;

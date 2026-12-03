import app from "./app";
import { env } from "./config/env";

if (!process.env.VERCEL) {
  const PORT = env.PORT;

  app.listen(PORT, () => {
    console.log(`EventHive API server is running on port ${PORT}`);
  });
}

export default app;

// server/src/index.ts
import app from "./app";
import { PORT } from "./config/env";
import { testConnection } from "./config/db";

async function startServer() {
  try {
    // Probar conexión a la base de datos
    await testConnection();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();




'use strict';

module.exports = {
    up(queryInterface) {
        return queryInterface.sequelize.query(`
            CREATE TABLE IF NOT EXISTS "files" (
                "id" SERIAL PRIMARY KEY,

                "storedName" VARCHAR(255) NOT NULL,
                "originalName" VARCHAR(255) NOT NULL,
                "mimeType" VARCHAR(100) DEFAULT NULL,
                "size" INTEGER DEFAULT NULL,
                "url" TEXT DEFAULT NULL,

                "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );`);
    },
    down(queryInterface) {
        return queryInterface.sequelize.query('DROP TABLE IF EXISTS "files";');
    },
};

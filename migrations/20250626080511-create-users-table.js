'use strict';

module.exports = {
    up(queryInterface) {
        return queryInterface.sequelize.query(`
            CREATE TABLE IF NOT EXISTS "users" (
                "id" SERIAL PRIMARY KEY,
                
                "email" VARCHAR(129) NOT NULL UNIQUE,
                "password" VARCHAR(255) NULL,
                "salt" VARCHAR(255) NULL,
                "username" VARCHAR (255) NOT NULL,
                "bio" TEXT NULL,
                "isVerified" BOOLEAN NOT NULL DEFAULT FALSE,

                "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );`);
    },
    down(queryInterface) {
        return queryInterface.sequelize.query('DROP TABLE IF EXISTS "users";');
    },
};

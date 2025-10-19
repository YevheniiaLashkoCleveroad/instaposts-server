'use strict';

module.exports = {
    up(queryInterface) {
        return queryInterface.sequelize.query(`
            CREATE TABLE IF NOT EXISTS "userBlocks" (
                "id" SERIAL PRIMARY KEY,

                "userId" INTEGER NOT NULL,
                "blockedUserId" INTEGER NOT NULL,

                "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "userBlocksUsersUserId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON UPDATE CASCADE ON DELETE RESTRICT,
                CONSTRAINT "userBlocksUsersBlockedUserId" FOREIGN KEY ("blockedUserId") REFERENCES "users"("id") ON UPDATE CASCADE ON DELETE RESTRICT
            );`);
    },
    down(queryInterface) {
        return queryInterface.sequelize.query(
            'DROP TABLE IF EXISTS "userBlocks";',
        );
    },
};

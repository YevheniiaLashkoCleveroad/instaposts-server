'use strict';

module.exports = {
    up(queryInterface) {
        return queryInterface.sequelize.query(`
            CREATE TABLE IF NOT EXISTS "userSubscriptions" (
                "id" SERIAL PRIMARY KEY,

                "userId" INTEGER NOT NULL,
                "subscribedToUserId" INTEGER NOT NULL,

                "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "userSubscriptionsUsersUserId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON UPDATE CASCADE ON DELETE RESTRICT,
                CONSTRAINT "userSubscriptionsUsersSubscribedToUserId" FOREIGN KEY ("subscribedToUserId") REFERENCES "users"("id") ON UPDATE CASCADE ON DELETE RESTRICT
            );`);
    },
    down(queryInterface) {
        return queryInterface.sequelize.query(
            'DROP TABLE IF EXISTS "userSubscriptions";',
        );
    },
};

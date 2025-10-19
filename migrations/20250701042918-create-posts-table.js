'use strict';

module.exports = {
    up(queryInterface) {
        return queryInterface.sequelize.query(`
            CREATE TABLE IF NOT EXISTS "posts" (
                "id" SERIAL PRIMARY KEY,

                "userId" INTEGER NOT NULL,
                "fileId" INTEGER NOT NULL,
                "description" VARCHAR(500) DEFAULT NULL,

                "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "postsUsersUserId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON UPDATE CASCADE ON DELETE RESTRICT,
                CONSTRAINT "postsFilesFileId" FOREIGN KEY ("fileId") REFERENCES "files"("id") ON UPDATE CASCADE ON DELETE RESTRICT
            );`);
    },
    down(queryInterface) {
        return queryInterface.sequelize.query('DROP TABLE IF EXISTS "posts";');
    },
};

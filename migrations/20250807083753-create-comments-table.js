'use strict';

module.exports = {
    up(queryInterface) {
        return queryInterface.sequelize.query(`
            CREATE TABLE IF NOT EXISTS "comments" (
                "id" SERIAL PRIMARY KEY,

                "content" TEXT NOT NULL,
                "authorId" INTEGER NOT NULL,
                "postId" INTEGER NOT NULL,

                "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                CONSTRAINT "commentsUsersAuthorId" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON UPDATE CASCADE ON DELETE RESTRICT,
                CONSTRAINT "commentsPostsPostId" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON UPDATE CASCADE ON DELETE RESTRICT
            );`);
    },
    down(queryInterface) {
        return queryInterface.sequelize.query(
            'DROP TABLE IF EXISTS "comments";',
        );
    },
};

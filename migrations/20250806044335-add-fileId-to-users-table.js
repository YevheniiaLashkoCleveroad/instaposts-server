'use strict';

module.exports = {
    async up(queryInterface) {
        return queryInterface.sequelize.query(`
            ALTER TABLE "users"
                ADD "fileId" INTEGER DEFAULT NULL,
                ADD CONSTRAINT "usersFilesFileId" FOREIGN KEY ("fileId") REFERENCES "files"("id") ON UPDATE CASCADE ON DELETE RESTRICT;
        `);
    },

    async down(queryInterface) {
        return queryInterface.sequelize.query(`
            ALTER TABLE "users"
                DROP CONSTRAINT "usersFilesFileId",
                DROP "fileId";
        `);
    },
};

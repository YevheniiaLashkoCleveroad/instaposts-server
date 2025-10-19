import { diskStorage } from 'multer';
import * as path from 'path';
import { FileInterceptor } from '@nestjs/platform-express';
import * as fs from 'node:fs';

export const filesDiskStorage = diskStorage({
    destination: (req: any, file, cb) => {
        const uploadPath = './uploads/files';

        fs.mkdirSync(uploadPath, { recursive: true });

        cb(null, uploadPath);
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);

        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    },
});

export const AvatarDiskInterceptor = () =>
    FileInterceptor('avatar', {
        storage: filesDiskStorage,
    });

export const PostDiskInterceptor = () =>
    FileInterceptor('file', {
        storage: filesDiskStorage,
    });

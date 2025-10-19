import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import {
    CommentPatterns,
    CreateCommentDto,
    CreateOrUpdatePostDto,
    CreateUserDto,
    GetCommentsDto,
    GetPostsDto,
    GetUsersDto,
    LoginUserDto,
    PostPatterns,
    RefreshSessionDto,
    SERVICE_NAMES,
    SessionPatterns,
    UpdateCommentDto,
    UpdateUserDto,
    UserPatterns,
    VerifyTokenDto,
} from '@app/common';

@Injectable()
export class GatewayService {
    constructor(
        @Inject(SERVICE_NAMES.users) private usersClient: ClientProxy,
        @Inject(SERVICE_NAMES.sessions) private sessionsClient: ClientProxy,
        @Inject(SERVICE_NAMES.posts) private postsClient: ClientProxy,
        @Inject(SERVICE_NAMES.comments) private commentsClient: ClientProxy,
    ) {}

    async createUser(data: CreateUserDto) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.createUser, { data }),
        );
    }

    async createSession(data: LoginUserDto) {
        return lastValueFrom(
            this.sessionsClient.send(SessionPatterns.createSession, { data }),
        );
    }

    async refreshSession(data: RefreshSessionDto) {
        return lastValueFrom(
            this.sessionsClient.send(SessionPatterns.refreshSession, { data }),
        );
    }

    async deleteSession(accessToken: string) {
        return lastValueFrom(
            this.sessionsClient.send(
                SessionPatterns.deleteSession,
                accessToken,
            ),
        );
    }

    async verifyToken(userId: number, data: VerifyTokenDto) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.verifyToken, {
                userId,
                token: data.token,
            }),
        );
    }

    async getUserProfile(userId: number) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.getUserProfileById, {
                userId,
            }),
        );
    }

    async updateUserProfile(
        userId: number,
        data: UpdateUserDto,
        avatar: Express.Multer.File,
    ) {
        const avatarData = this.getFileData(avatar);

        return lastValueFrom(
            this.usersClient.send(UserPatterns.updateUser, {
                userId,
                data,
                avatarData,
            }),
        );
    }

    getFileData(file: Express.Multer.File) {
        let fileData: Object | null = null;

        if (file) {
            fileData = {
                storedName: file.filename,
                originalName: file.originalname,
                mimeType: file.mimetype,
                size: file.size,
                url: file.filename ? `/uploads/files/${file.filename}` : null,
            };
        }

        return fileData;
    }

    async deleteUserProfile(userId: number) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.deleteUser, {
                userId,
            }),
        );
    }

    async getUsers(userId: number, query: GetUsersDto) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.getUsers, { userId, query }),
        );
    }

    async createPost(
        userId: number,
        data: CreateOrUpdatePostDto,
        file: Express.Multer.File,
    ) {
        const fileData = this.getFileData(file);

        return lastValueFrom(
            this.postsClient.send(PostPatterns.createPost, {
                userId,
                data,
                fileData,
            }),
        );
    }

    async getPosts(query: GetPostsDto) {
        return lastValueFrom(
            this.postsClient.send(PostPatterns.getPosts, { query }),
        );
    }

    async getPost(postId: number) {
        return lastValueFrom(
            this.postsClient.send(PostPatterns.getPostById, { postId }),
        );
    }

    async updatePost(
        userId: number,
        postId: number,
        data: CreateOrUpdatePostDto,
    ) {
        return lastValueFrom(
            this.postsClient.send(PostPatterns.updatePost, {
                userId,
                postId,
                data,
            }),
        );
    }

    async deletePost(userId: number, postId: number) {
        return lastValueFrom(
            this.postsClient.send(PostPatterns.deletePost, { userId, postId }),
        );
    }

    async createComment(authorId: number, data: CreateCommentDto) {
        return lastValueFrom(
            this.commentsClient.send(CommentPatterns.createComment, {
                authorId,
                data,
            }),
        );
    }

    async getComments(query: GetCommentsDto) {
        return lastValueFrom(
            this.commentsClient.send(CommentPatterns.getComments, {
                query,
            }),
        );
    }

    async updateComment(
        authorId: number,
        commentId: number,
        data: UpdateCommentDto,
    ) {
        return lastValueFrom(
            this.commentsClient.send(CommentPatterns.updateComment, {
                authorId,
                commentId,
                data,
            }),
        );
    }

    async deleteComment(authorId: number, commentId: number) {
        return lastValueFrom(
            this.commentsClient.send(CommentPatterns.deleteComment, {
                authorId,
                commentId,
            }),
        );
    }

    async createSubscription(userId: number, subscribeToUserId: number) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.subscribeToUser, {
                userId,
                subscribeToUserId,
            }),
        );
    }

    async deleteSubscription(userId: number, subscribeToUserId: number) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.unsubscribeFromUser, {
                userId,
                subscribeToUserId,
            }),
        );
    }

    async blockUser(userId: number, blockedUserId: number) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.blockUser, {
                userId,
                blockedUserId,
            }),
        );
    }

    async unblockUser(userId: number, blockedUserId: number) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.unblockUser, {
                userId,
                blockedUserId,
            }),
        );
    }

    async resendVerificationEmail(userId: number) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.resendVerificationEmail, {
                userId,
            }),
        );
    }

    async getFollowers(userId: number, query: GetUsersDto) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.getFollowers, { userId, query }),
        );
    }

    async getFollowing(userId: number, query: GetUsersDto) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.getFollowing, { userId, query }),
        );
    }

    async getBlockedMe(userId: number, query: GetUsersDto) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.getBlockedMe, { userId, query }),
        );
    }

    async getBlockedByMe(userId: number, query: GetUsersDto) {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.getBlockedByMe, {
                userId,
                query,
            }),
        );
    }
}

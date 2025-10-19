import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    Req,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import { GatewayService } from './gateway.service';
import {
    CreateCommentDto,
    CreateOrUpdatePostDto,
    CreateUserDto,
    GetCommentsDto,
    GetPostsDto,
    GetUsersDto,
    IdDto,
    LoginUserDto,
    Public,
    RefreshSessionDto,
    UpdateCommentDto,
    UpdateUserDto,
    VerifyTokenDto,
} from '@app/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
    AvatarDiskInterceptor,
    PostDiskInterceptor,
} from '@app/common/multer/multer.config';

@Controller('api')
export class GatewayController {
    constructor(private readonly gatewayService: GatewayService) {}

    @Public()
    @ApiTags('users')
    @Post('users/signup')
    async createUser(@Body() body: CreateUserDto) {
        return await this.gatewayService.createUser(body);
    }

    @Public()
    @ApiTags('sessions')
    @Post('sessions')
    async createSession(@Body() body: LoginUserDto) {
        return await this.gatewayService.createSession(body);
    }

    @ApiBearerAuth()
    @ApiTags('sessions')
    @Put('sessions')
    async refreshSession(@Body() body: RefreshSessionDto) {
        return await this.gatewayService.refreshSession(body);
    }

    @ApiBearerAuth()
    @ApiTags('sessions')
    @Delete('sessions')
    async deleteSession(@Req() req: Request) {
        const authHeader = req.headers['authorization'];
        const token = authHeader?.split(' ')[1];

        return await this.gatewayService.deleteSession(token);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Put('users/verify')
    async verifyToken(@Body() body: VerifyTokenDto, @Req() req: any) {
        return await this.gatewayService.verifyToken(req.userId, body);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Get('users/me')
    async getMyProfile(@Req() req: any) {
        return await this.gatewayService.getUserProfile(req.userId);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Get('users/:id/followers')
    async getFollowers(@Param() param: IdDto, @Query() query: GetUsersDto) {
        return await this.gatewayService.getFollowers(param.id, query);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Get('users/:id/following')
    async getFollowing(@Param() param: IdDto, @Query() query: GetUsersDto) {
        return await this.gatewayService.getFollowing(param.id, query);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Get('users/blocked-me')
    async getBlockedMe(@Req() req: any, @Query() query: GetUsersDto) {
        return await this.gatewayService.getBlockedMe(req.userId, query);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Get('users/blocked-by-me')
    async getBlockedByMe(@Req() req: any, @Query() query: GetUsersDto) {
        return await this.gatewayService.getBlockedByMe(req.userId, query);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Get('users/:id')
    async getUserProfile(@Param() param: IdDto) {
        return await this.gatewayService.getUserProfile(param.id);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Put('users')
    @UseInterceptors(AvatarDiskInterceptor())
    async updateMyProfile(
        @Req() req: any,
        @Body() body: UpdateUserDto,
        @UploadedFile() avatar: Express.Multer.File,
    ) {
        return await this.gatewayService.updateUserProfile(
            req.userId,
            body,
            avatar,
        );
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Delete('users')
    async deleteMyProfile(@Req() req: any) {
        return await this.gatewayService.deleteUserProfile(req.userId);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Get('users')
    async getUsers(@Req() req: any, @Query() query: GetUsersDto) {
        return await this.gatewayService.getUsers(req.userId, query);
    }

    @ApiBearerAuth()
    @ApiTags('posts')
    @Post('posts')
    @UseInterceptors(PostDiskInterceptor())
    async createPost(
        @Req() req: any,
        @Body() body: CreateOrUpdatePostDto,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return await this.gatewayService.createPost(req.userId, body, file);
    }

    @ApiBearerAuth()
    @ApiTags('posts')
    @Get('posts')
    async getPosts(@Query() query: GetPostsDto) {
        return await this.gatewayService.getPosts(query);
    }

    @ApiBearerAuth()
    @ApiTags('posts')
    @Get('posts/:id')
    async getPost(@Param() param: IdDto) {
        return await this.gatewayService.getPost(param.id);
    }

    @ApiBearerAuth()
    @ApiTags('posts')
    @Put('posts/:id')
    async updatePost(
        @Req() req: any,
        @Param() param: IdDto,
        @Body() body: CreateOrUpdatePostDto,
    ) {
        return await this.gatewayService.updatePost(req.userId, param.id, body);
    }

    @ApiBearerAuth()
    @ApiTags('posts')
    @Delete('posts/:id')
    async deletePost(@Req() req: any, @Param() param: IdDto) {
        return await this.gatewayService.deletePost(req.userId, param.id);
    }

    @ApiBearerAuth()
    @ApiTags('comments')
    @Post('comments')
    async createComment(@Req() req: any, @Body() body: CreateCommentDto) {
        return await this.gatewayService.createComment(req.userId, body);
    }

    @ApiBearerAuth()
    @ApiTags('comments')
    @Get('comments')
    async getComments(@Query() query: GetCommentsDto) {
        return await this.gatewayService.getComments(query);
    }

    @ApiBearerAuth()
    @ApiTags('comments')
    @Put('comments/:id')
    async updateComment(
        @Req() req: any,
        @Param() param: IdDto,
        @Body() body: UpdateCommentDto,
    ) {
        return await this.gatewayService.updateComment(
            req.userId,
            param.id,
            body,
        );
    }

    @ApiBearerAuth()
    @ApiTags('comments')
    @Delete('comments/:id')
    async deleteComment(@Req() req: any, @Param() param: IdDto) {
        return await this.gatewayService.deleteComment(req.userId, param.id);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Post('users/subscriptions')
    async createSubscription(@Req() req: any, @Body() body: IdDto) {
        return await this.gatewayService.createSubscription(
            req.userId,
            body.id,
        );
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Delete('users/subscriptions')
    async deleteSubscription(@Req() req: any, @Body() body: IdDto) {
        return await this.gatewayService.deleteSubscription(
            req.userId,
            body.id,
        );
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Post('users/blocks')
    async blockUser(@Req() req: any, @Body() body: IdDto) {
        return await this.gatewayService.blockUser(req.userId, body.id);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Delete('users/blocks')
    async unblockUser(@Req() req: any, @Body() body: IdDto) {
        return await this.gatewayService.unblockUser(req.userId, body.id);
    }

    @ApiBearerAuth()
    @ApiTags('users')
    @Post('users/resend-verification-email')
    async resendVerificationEmail(@Req() req: any) {
        return await this.gatewayService.resendVerificationEmail(req.userId);
    }
}

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
  Patch,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post('conversations')
  createConversation(
    @Request() req,
    @Body() createConversationDto: CreateConversationDto,
  ) {
    return this.messagesService.createConversation(req.user.id, createConversationDto);
  }

  @Get('conversations')
  findAllConversations(@Request() req) {
    return this.messagesService.findAllConversations(req.user.id);
  }

  @Get('conversations/:id')
  findOneConversation(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.messagesService.findOne(id, req.user.id);
  }

  @Get('conversations/:id/messages')
  getMessages(
    @Request() req,
    @Param('id', ParseIntPipe) conversationId: number,
  ) {
    return this.messagesService.getMessages(conversationId, req.user.id);
  }

  @Post()
  sendMessage(@Request() req, @Body() sendMessageDto: SendMessageDto) {
    return this.messagesService.sendMessage(req.user.id, sendMessageDto);
  }

  @Patch('conversations/:id/read')
  markAsRead(@Request() req, @Param('id', ParseIntPipe) conversationId: number) {
    return this.messagesService.markAsRead(conversationId, req.user.id);
  }
}

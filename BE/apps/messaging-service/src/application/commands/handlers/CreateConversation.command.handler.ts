import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { RpcExceptionHelper } from '@app/common';
import { In, Repository } from 'typeorm';
import { Conversation } from '../../../domain/entities/conversation.entity';
import { ConversationParticipant } from '../../../domain/entities/conversation-participant.entity';
import { CreateConversationCommand } from '../CreateConversation.command';

@CommandHandler(CreateConversationCommand)
export class CreateConversationCommandHandler implements ICommandHandler<CreateConversationCommand> {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
    @InjectRepository(ConversationParticipant)
    private readonly participantRepository: Repository<ConversationParticipant>,
  ) {}

  async execute(command: CreateConversationCommand): Promise<Conversation> {
    const { creatorId } = command;
    const memberIds = [...new Set(command.memberIds)].filter(
      (id) => id !== creatorId,
    );
    if (memberIds.length === 0) {
      throw RpcExceptionHelper.badRequest(
        'A conversation needs at least one other participant',
      );
    }

    const isGroup = memberIds.length > 1;
    const allMemberIds = [creatorId, ...memberIds];

    if (!isGroup) {
      const existing = await this.findDirectConversation(
        creatorId,
        memberIds[0],
      );
      if (existing) return existing;
    }

    const conversation = this.conversationRepository.create({ isGroup });
    const savedConversation =
      await this.conversationRepository.save(conversation);

    const participants = allMemberIds.map((userId) =>
      this.participantRepository.create({
        userId,
        conversationId: savedConversation.id,
      }),
    );
    await this.participantRepository.save(participants);

    return savedConversation;
  }

  private async findDirectConversation(
    userId: string,
    otherUserId: string,
  ): Promise<Conversation | undefined> {
    const mine = await this.participantRepository.find({
      where: { userId, conversation: { isGroup: false } },
      relations: ['conversation'],
    });
    if (mine.length === 0) return undefined;

    const shared = await this.participantRepository.findOne({
      where: {
        userId: otherUserId,
        conversationId: In(mine.map((p) => p.conversationId)),
      },
    });
    return mine.find((p) => p.conversationId === shared?.conversationId)
      ?.conversation;
  }
}

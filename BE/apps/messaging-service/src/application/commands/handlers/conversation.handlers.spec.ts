import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { CreateConversationCommand } from '../CreateConversation.command';
import { PostMessageCommand } from '../PostMessage.command';
import { CreateConversationCommandHandler } from './CreateConversation.command.handler';
import { PostMessageCommandHandler } from './PostMessage.command.handler';

const mock = () => jest.fn<(...args: any[]) => any>();

describe('CreateConversationCommandHandler', () => {
  const conversations = { create: mock(), save: mock() };
  const participants = {
    create: mock(),
    save: mock(),
    find: mock(),
    findOne: mock(),
  };
  const handler = new CreateConversationCommandHandler(
    conversations as never,
    participants as never,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    conversations.save.mockResolvedValue({ id: 'new' });
    participants.create.mockImplementation((value) => value);
    participants.find.mockResolvedValue([]);
  });

  it('reuses the existing direct conversation', async () => {
    participants.find.mockResolvedValue([
      { conversationId: 'old', conversation: { id: 'old' } },
    ]);
    participants.findOne.mockResolvedValue({ conversationId: 'old' });

    const result = await handler.execute(
      new CreateConversationCommand('buyer', ['seller']),
    );

    expect(result).toEqual({ id: 'old' });
    expect(conversations.save).not.toHaveBeenCalled();
  });

  it('creates a direct conversation and ignores duplicate IDs', async () => {
    await handler.execute(
      new CreateConversationCommand('buyer', ['buyer', 'seller', 'seller']),
    );

    expect(conversations.create).toHaveBeenCalledWith({ isGroup: false });
    expect(participants.save).toHaveBeenCalledWith([
      { userId: 'buyer', conversationId: 'new' },
      { userId: 'seller', conversationId: 'new' },
    ]);
  });

  it('rejects a conversation with only yourself', async () => {
    await expect(
      handler.execute(new CreateConversationCommand('buyer', ['buyer'])),
    ).rejects.toBeDefined();
    expect(conversations.save).not.toHaveBeenCalled();
  });
});

describe('PostMessageCommandHandler', () => {
  it('rejects a sender who is not a participant', async () => {
    const repo = {
      find: mock().mockResolvedValue([{ userId: 'seller' }]),
      save: mock(),
    };
    const transaction = {
      execute: (work: (manager: unknown) => unknown) =>
        work({ getRepository: () => repo }),
    };
    const handler = new PostMessageCommandHandler(
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      transaction as never,
    );

    await expect(
      handler.execute(new PostMessageCommand('stranger', 'c1', 'hi')),
    ).rejects.toBeDefined();
    expect(repo.save).not.toHaveBeenCalled();
  });
});

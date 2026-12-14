import { Test } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from './events.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import { anEvent, club, dara } from '../testing/fixtures.js';

describe('EventsService', () => {
  let service: EventsService;
  let prisma: PrismaMock;

  beforeEach(async () => {
    prisma = createPrismaMock();
    const moduleRef = await Test.createTestingModule({
      providers: [EventsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(EventsService);
  });

  describe('findAll', () => {
    it('without filters: all events, soonest first', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll();
      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: { category: undefined },
        orderBy: { startsAt: 'asc' },
      });
    });

    // TODO A3
    it('search looks in the title and the location, ignoring case and spaces around it', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll({ search: '  git  ', category: 'workshop' });

      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: {
          category: 'workshop',
          OR: [
            { title: { contains: 'git', mode: 'insensitive' } },
            { location: { contains: 'git', mode: 'insensitive' } },
          ],
        },
        orderBy: { startsAt: 'asc' },
      });
    });

    it('an empty search is no search', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll({ search: '   ' });

      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: { category: undefined },
        orderBy: { startsAt: 'asc' },
      });
    });
  });

  // TODO A3
  it('create sets the organiser from the logged-in user', async () => {
    const dto = {
      title: 'Hackathon',
      description: '24h coding',
      category: 'workshop',
      location: 'Lab 1',
      startsAt: new Date('2026-12-01T10:00:00Z'),
      capacity: 50,
    };
    const created = anEvent({ ...dto, organiserId: club.id });
    prisma.event.create.mockResolvedValue(created);

    const result = await service.create(dto as never, club);

    expect(result).toEqual(created);
    expect(prisma.event.create).toHaveBeenCalledWith({
      data: { ...dto, organiserId: club.id },
    });
  });

  describe('update and remove: only the event’s own organiser', () => {
    // TODO A3
    it('the owner may update', async () => {
      const event = anEvent({ id: 2, organiserId: club.id });
      const updated = { ...event, title: 'Updated Title' };
      prisma.event.findUnique.mockResolvedValue(event);
      prisma.event.update.mockResolvedValue(updated);

      const result = await service.update(2, { title: 'Updated Title' }, club);

      expect(result).toEqual(updated);
      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id: 2 },
        data: { title: 'Updated Title' },
      });
    });

    it('another organiser gets 403 and nothing is written', async () => {
      const event = anEvent({ id: 2, organiserId: club.id });
      const otherOrganiser = { ...dara, id: 99, role: 'ORGANISER' as const };
      prisma.event.findUnique.mockResolvedValue(event);

      await expect(
        service.update(2, { title: 'Hacked' }, otherOrganiser),
      ).rejects.toThrow(ForbiddenException);
      await expect(service.remove(2, otherOrganiser)).rejects.toThrow(
        ForbiddenException,
      );

      expect(prisma.event.update).not.toHaveBeenCalled();
      expect(prisma.event.delete).not.toHaveBeenCalled();
    });

    it('a missing event is 404 before any ownership check', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.update(99, { title: 'Updated' }, club),
      ).rejects.toThrow(NotFoundException);
      await expect(service.remove(99, club)).rejects.toThrow(
        NotFoundException,
      );

      expect(prisma.event.update).not.toHaveBeenCalled();
      expect(prisma.event.delete).not.toHaveBeenCalled();
    });
  });
});
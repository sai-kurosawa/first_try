import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { ReservationStatus } from '../domain/reservation/reservation.entity';

@Injectable()
export class CompletePastReservationsBatchService {
  private readonly logger = new Logger(CompletePastReservationsBatchService.name);

  constructor(private readonly prisma: PrismaService) {}

  async execute(): Promise<{
    success: boolean;
    updatedCount: number;
    errorCount: number;
    duration: number;
  }> {
    this.logger.log('Starting complete past reservations batch job');
    const startTime = Date.now();

    let updatedCount = 0;
    let errorCount = 0;

    try {
      const now = new Date();

      const targetReservations = await this.prisma.reservation.findMany({
        where: {
          status: ReservationStatus.NEW,
          session: {
            endAt: { lt: now },
          },
        },
        include: {
          session: { select: { endAt: true } },
        },
      });

      this.logger.log(
        `Found ${targetReservations.length} NEW reservations with past session end time`,
      );

      for (const reservation of targetReservations) {
        try {
          await this.prisma.reservation.update({
            where: { id: reservation.id },
            data: {
              status: ReservationStatus.COMPLETED,
              updatedAt: now,
            },
          });
          updatedCount++;
          this.logger.debug(
            `Updated reservation ${reservation.id} to COMPLETED (session endAt: ${reservation.session.endAt.toISOString()})`,
          );
        } catch (error) {
          errorCount++;
          this.logger.error(
            `Failed to update reservation ${reservation.id}`,
            error instanceof Error ? error.stack : String(error),
          );
        }
      }

      const duration = Date.now() - startTime;
      this.logger.log(
        `Complete past reservations batch job finished: ${updatedCount} updated, ${errorCount} errors (${duration}ms)`,
      );

      return {
        success: true,
        updatedCount,
        errorCount,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        'Error in complete past reservations batch job',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        success: false,
        updatedCount,
        errorCount: errorCount + 1,
        duration,
      };
    }
  }
}

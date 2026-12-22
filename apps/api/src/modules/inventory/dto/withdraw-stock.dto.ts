import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, Max, Min } from 'class-validator';

const strategies = ['atomic', 'optimistic', 'pessimistic'] as const;

export class WithdrawStockDto {
  @ApiProperty({ minimum: 1, maximum: 99_999, example: 1 })
  @IsInt()
  @Min(1)
  @Max(99_999)
  units!: number;

  @ApiProperty({ enum: strategies, example: 'atomic' })
  @IsIn(strategies)
  strategy!: (typeof strategies)[number];
}
